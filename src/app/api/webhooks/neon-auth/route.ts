import { ApiError, limitedBody } from "@/lib/requestBody";
import { createPublicKey, verify, type JsonWebKey } from "node:crypto";
import { join } from "node:path";
import nodemailer from "nodemailer";
import sharp from "sharp";
import { otpEmail, otpEvent } from "@/lib/auth/otpEmail";

async function authenticated(headers: Headers, body: string) {
  const kid = headers.get("neon-better-auth-signature-kid");
  const timestamp = headers.get("neon-better-auth-timestamp");
  const signature = headers.get("neon-better-auth-signature");
  if (
    !kid ||
    !timestamp ||
    !/^\d{13}$/.test(timestamp) ||
    Math.abs(Date.now() - Number(timestamp)) > 300_000 ||
    !signature
  )
    return false;
  const parts = signature.match(/^([\w-]+)\.\.([\w-]+)$/);
  if (!parts) return false;
  const response = await fetch(
    process.env.NEON_AUTH_BASE_URL!.replace(/\/$/, "") +
      "/.well-known/jwks.json",
    {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(3000),
    },
  );
  if (!response.ok) throw Error("Auth keys unavailable");
  const { keys } = (await response.json()) as {
    keys: (JsonWebKey & { kid: string })[];
  };
  const key = keys.find((k) => k.kid === kid && k.crv === "Ed25519");
  if (!key) return false;
  // Neon signs the encoded timestamp and base64url-encoded raw body as a detached JWS.
  const payload = timestamp + "." + Buffer.from(body).toString("base64url");
  const input = parts[1] + "." + Buffer.from(payload).toString("base64url");
  return verify(
    null,
    Buffer.from(input),
    createPublicKey({ key, format: "jwk" }),
    Buffer.from(parts[2], "base64url"),
  );
}

async function deliver(to: string, data: Parameters<typeof otpEmail>[0]) {
  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USERNAME,
    SMTP_PASSWORD,
    SMTP_FROM_EMAIL,
  } = process.env;
  if (
    !SMTP_HOST ||
    !SMTP_PORT ||
    !SMTP_USERNAME ||
    !SMTP_PASSWORD ||
    !SMTP_FROM_EMAIL
  )
    throw Error("Missing SMTP settings");
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: SMTP_PORT === "465",
    requireTLS: true,
    auth: { user: SMTP_USERNAME, pass: SMTP_PASSWORD },
    connectionTimeout: 4000,
    greetingTimeout: 4000,
    socketTimeout: 8000,
  });
  const content = await sharp(
    join(process.cwd(), "public/assets/mascots/chime.webp"),
  )
    .resize(288, 288, { fit: "contain", background: "transparent" })
    .png()
    .toBuffer();
  await transport.sendMail({
    from: { name: "VYBE", address: SMTP_FROM_EMAIL },
    to,
    ...otpEmail(data),
    attachments: [{ filename: "chime.png", content, cid: "chime@vybe" }],
  });
}

// Coalesce retries on the same server while SMTP is in flight or already accepted.
const deliveries = new Map<string, Promise<void>>();
export async function POST(request: Request) {
  try {
    const body = await limitedBody(request, 65536).text();
    if (!(await authenticated(request.headers, body)))
      return new Response(null, { status: 401 });
    const parsed = otpEvent.safeParse(JSON.parse(body));
    if (!parsed.success) return new Response(null, { status: 400 });
    const { event_id, user, event_data } = parsed.data;
    if (Date.parse(event_data.expires_at) <= Date.now())
      return new Response(null, { status: 204 });
    let pending = deliveries.get(event_id);
    if (!pending) {
      pending = deliver(user.email, event_data).catch((error) => {
        deliveries.delete(event_id);
        throw error;
      });
      deliveries.set(event_id, pending);
      setTimeout(() => deliveries.delete(event_id), 300_000).unref();
    }
    await pending;
    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof ApiError)
      return new Response(null, { status: error.status });
    console.error("Neon Auth email delivery failed");
    return new Response(null, { status: 503 });
  }
}
