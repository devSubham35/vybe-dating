import { client, check } from "@/lib/auth/client";
import { signup } from "../schemas/auth";
import type { Fields } from "../types";
export function sendCode(email: string) {
  return check(
    client.emailOtp.sendVerificationOtp({ email, type: "email-verification" }),
  );
}
export function useRegister() {
  return async (input: Fields) => {
    const data = signup.parse(input);
    await check(client.signUp.email(data));
    sessionStorage.setItem("verify", data.email);
    location.assign("/verify");
  };
}
