// Run only through tests/billing.sh in a disposable, Unix socket-only PostgreSQL cluster.
const assert = require("node:assert/strict");
const { createHmac, randomUUID } = require("node:crypto");
const postgres = require("postgres").default ?? require("postgres");
const Razorpay = require("razorpay");
const dir = process.env.VYBE_TEST_SOCKET;
assert.ok(dir?.startsWith("/tmp/vybe-billing-"));
const pool = (globalThis.pool = postgres({
  host: dir,
  port: 5432,
  database: "postgres",
  user: process.env.USER,
  prepare: false,
}));
const secret = randomUUID();
Object.assign(process.env, {
  NEON_AUTH_BASE_URL: "https://example.invalid",
  NEON_AUTH_COOKIE_SECRET: randomUUID(),
  RAZORPAY_KEY_ID: "local",
  RAZORPAY_KEY_SECRET: secret,
  RAZORPAY_WEBHOOK_SECRET: secret,
});
const signature = (s) => createHmac("sha256", secret).update(s).digest("hex");
const body = (v) =>
  new Request("http://localhost", { method: "POST", body: JSON.stringify(v) });
const order = randomUUID(),
  payment = randomUUID();
let amount = 10;
Razorpay.prototype.addResources = function () {
  this.orders = {
    create: async (data) => {
      assert.equal(data.amount, 499000);
      return { id: order };
    },
  };
  this.payments = {
    fetch: async (id) => {
      assert.equal(id, payment);
      return { order_id: order, amount, currency: "INR", status: "captured" };
    },
  };
};
const {
  checkout,
  verify,
  history,
  manage,
  webhook,
} = require("../src/features/subscription/service.ts");
const { moderate, dashboard } = require("../src/features/admin/service.ts");
const { list } = require("../src/features/likes/service.ts");
async function run() {
  const id = randomUUID(),
    other = randomUUID();
  await pool`insert into neon_auth."user"(id) values (${id}),(${other})`;
  await pool`insert into users(id) values (${id}),(${other})`;
  const choice = { plan: "Pro", months: 12 };
  const result = await checkout(id, body(choice));
  assert.equal(result.amount, 499000);
  const receipt = {
    razorpay_payment_id: payment,
    razorpay_order_id: order,
    razorpay_signature: signature(order + "|" + payment),
  };
  await assert.rejects(verify(other, body(receipt)), /Unknown order/);
  await assert.rejects(
    verify(id, body({ ...receipt, razorpay_signature: "0".repeat(64) })),
    /signature/,
  );
  await assert.rejects(verify(id, body(receipt)), /not captured/);
  const event = (type) => {
    const text = JSON.stringify({
      event: type,
      payload: { payment: { entity: { order_id: order, id: payment } } },
    });
    return new Request("http://localhost", {
      body: text,
      method: "POST",
      headers: { "x-razorpay-signature": signature(text) },
    });
  };
  await webhook(event("payment.failed"));
  assert.ok((await history(id, body({}))).payments[0].failedAt);
  amount = result.amount;
  await Promise.all([
    verify(id, body(receipt)),
    webhook(event("payment.captured")),
  ]);
  const sub = await history(id, body({}));
  assert.equal(sub.plan, "Pro");
  assert.equal(sub.expires.getUTCFullYear(), new Date().getUTCFullYear() + 1);
  assert.equal((await list(id, body({}))).locked, false);
  await manage(id, body({ action: "boost" }));
  await assert.rejects(manage(id, body({ action: "boost" })), /seven days/);
  await manage(id, body({ action: "cancel" }));
  assert.equal((await list(id, body({}))).locked, true);
  await moderate(other, body({ op: "Suspend", id }));
  const admin = await dashboard(other, body({}));
  assert.equal(admin.members.find((m) => m.id === id).banned, true);
  await moderate(other, body({ op: "Restore", id }));
  console.log(
    "Local PostgreSQL + simulated Razorpay: pricing, ownership, signature, failed payment, duplicate capture, annual term, boost, cancellation, moderation passed",
  );
}
run()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
