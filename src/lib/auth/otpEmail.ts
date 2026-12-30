import { z } from "zod";

export const otpEvent = z.object({
  event_id: z.string().min(1),
  event_type: z.literal("send.otp"),
  user: z.object({ email: z.email() }),
  event_data: z.object({
    otp_code: z.string().regex(/^\d{6}$/),
    otp_type: z.enum(["email-verification", "forget-password", "sign-in"]),
    expires_at: z.iso.datetime({ offset: true }),
  }),
});

const copy = {
  "email-verification": [
    "Verify your email",
    "Enter this code in VYBE to confirm your email address.",
  ],
  "forget-password": [
    "Reset your password",
    "Enter this code in VYBE to choose a new password.",
  ],
  "sign-in": [
    "Sign in to VYBE",
    "Enter this code in VYBE to finish signing in.",
  ],
};

export function otpEmail(data: z.infer<typeof otpEvent>["event_data"]) {
  const [title, instructions] = copy[data.otp_type];
  const code = data.otp_code;
  const safety =
    "Never share this code. If you didn’t request it, you can safely ignore this email.";
  return {
    subject: title + " · VYBE",
    text: title + "\n\n" + instructions + "\n\n" + code + "\n\n" + safety,
    html: `<!doctype html>
<html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body style="margin:0;background:#f3f3ed;font-family:Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;overflow:hidden">Your one-time VYBE code is inside.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:500px;background:#10110f;border-radius:28px;color:#fff">
<tr><td align="center" style="padding:30px 20px 0;font-size:30px;letter-spacing:-2px;font-weight:900">VYBE<span style="color:#d7ff40">.</span></td></tr>
<tr><td align="center" style="padding:14px 0 8px"><img src="cid:chime@vybe" alt="" width="144" height="144" style="display:block"></td></tr>
<tr><td align="center" style="padding:0 24px 24px">
<h1 style="margin:0 0 12px;font-size:30px;line-height:1.15;letter-spacing:-1px;color:#fff">${title}<span style="color:#d7ff40">.</span></h1>
<p style="max-width:320px;margin:0;font-size:16px;line-height:24px;color:#c9cbc4">${instructions}</p>
</td></tr>
<tr><td align="center" style="padding:0 20px 28px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:340px;background:#d7ff40;border-radius:18px"><tr>
<td align="center" dir="ltr" style="padding:18px 0 18px 6px;color:#10110f;font:bold 34px/42px 'Courier New',monospace;letter-spacing:6px;white-space:nowrap">${code}</td>
</tr></table></td></tr>
<tr><td align="center" style="padding:0 26px 30px"><p style="margin:0;max-width:330px;color:#b3b5af;font-size:13px;line-height:20px">${safety}</p></td></tr>
</table>
<p style="color:#61635c;font-size:13px;font-weight:bold;margin:20px 0">Less swiping. More connecting.</p>
</td></tr></table></body></html>`,
  };
}
