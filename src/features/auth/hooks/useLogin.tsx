import { loginPlan } from "@/features/subscription/planLink";
import { client, check } from "@/lib/auth/client";
import { credentials } from "../schemas/auth";
import type { Fields } from "../types";
export function useLogin() {
  return async (input: Fields) => {
    await check(client.signIn.email(credentials.parse(input)));
    location.replace(loginPlan()?.checkout ?? "/discover");
  };
}
