import { loginPlan } from "@/features/subscription/planLink";
import { useMutation } from "@tanstack/react-query";
import { check, client } from "@/lib/auth/client";
export function useGoogle() {
  return useMutation({
    mutationFn: () =>
      check(
        client.signIn.social({
          provider: "google",
          callbackURL:
            location.origin + "/auth/return" + (loginPlan()?.query ?? ""),
          errorCallbackURL:
            location.origin + "/login" + (loginPlan()?.query ?? ""),
        }),
      ),
  });
}
