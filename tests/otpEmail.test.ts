import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import test from "node:test";
import nodemailer, { type SendMailOptions } from "nodemailer";
import { POST } from "../src/app/api/webhooks/neon-auth/route";

test("OTP webhook checks signatures and sends one branded email across retries", async (t) => {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const kid = "test-key";
  const key = { ...publicKey.export({ format: "jwk" }), kid };
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ keys: [key] }),
  );
  const sendMail = t.mock.fn(async (_message: SendMailOptions) => ({}));
  t.mock.method(nodemailer, "createTransport", () => ({ sendMail }));
  const original = process.env;
  process.env = {
    ...original,
    NEON_AUTH_BASE_URL: "https://example.com",
    SMTP_HOST: "example.com",
    SMTP_PORT: "465",
    SMTP_USERNAME: "test",
    SMTP_PASSWORD: "test",
    SMTP_FROM_EMAIL: "sender@example.com",
  };
  t.after(() => {
    process.env = original;
  });
  const body = JSON.stringify({
    event_id: "test",
    event_type: "send.otp",
    user: { email: "test@example.com" },
    event_data: {
      otp_code: "012345",
      otp_type: "email-verification",
      expires_at: new Date(Date.now() + 60000).toISOString(),
    },
  });
  const timestamp = String(Date.now());
  const header = Buffer.from(JSON.stringify({ alg: "EdDSA", kid })).toString(
    "base64url",
  );
  const payload = Buffer.from(
    timestamp + "." + Buffer.from(body).toString("base64url"),
  ).toString("base64url");
  const signature = sign(
    null,
    Buffer.from(header + "." + payload),
    privateKey,
  ).toString("base64url");
  const request = (text: string) =>
    new Request("https://example.com", {
      method: "POST",
      body: text,
      headers: {
        "neon-better-auth-signature": header + ".." + signature,
        "neon-better-auth-signature-kid": kid,
        "neon-better-auth-timestamp": timestamp,
      },
    });
  assert.equal((await POST(request(body + " "))).status, 401);
  assert.equal(sendMail.mock.callCount(), 0);
  for (let i = 0; i < 2; i++)
    assert.equal((await POST(request(body))).status, 204);
  assert.equal(sendMail.mock.callCount(), 1);
  const mail = sendMail.mock.calls[0].arguments[0];
  assert.equal(mail.to, "test@example.com");
  assert.match(String(mail.html), /012345/);
  assert.match(String(mail.text), /012345/);
  assert.match(String(mail.html), /cid:chime@vybe/);
  assert.equal(mail.attachments?.[0].cid, "chime@vybe");
});
