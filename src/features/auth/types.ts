import type { identity } from "@/lib/auth/server";
export type Viewer = NonNullable<Awaited<ReturnType<typeof identity>>>;
export type Mode =
  | "login"
  | "register"
  | "forgot-password"
  | "reset-password"
  | "recovery"
  | "verify";
export type Fields = {
  name: string;
  email: string;
  password: string;
  otp: string;
};
