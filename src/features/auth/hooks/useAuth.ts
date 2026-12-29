import { useMutation } from "@tanstack/react-query";
import { client, check } from "@/lib/auth/client";
import { email, password, otp } from "../schemas/auth";
import { sendCode, useRegister, verifyCode } from "./useRegister";
import { useLogin } from "./useLogin";
import type { Fields, Mode } from "../types";
import { useContext } from "react";
import { RecoveryContext, pendingReset, savePendingReset } from "./recovery";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
export function useAuth(mode: Mode, accountEmail?: string) {
  const code = useContext(RecoveryContext),
    router = useRouter();
  const login = useLogin(),
    register = useRegister();
  return useMutation({
    mutationFn: async (data: Fields) => {
      if (mode === "register") return register(data);
      if (mode === "login") return login(data);
      const address = email.parse(accountEmail ?? data.email);
      if (mode === "verify") {
        if (!data.otp) {
          await sendCode(address);
          toast.success("Check your inbox for the code.");
          return;
        }
        await verifyCode(address, data.otp);
        const signup =
          sessionStorage.getItem("verify")?.toLowerCase() ===
          address.toLowerCase();
        if (signup) sessionStorage.removeItem("verify");
        location.replace(accountEmail && !signup ? "/settings" : "/onboarding");
        return;
      }
      if (mode === "forgot-password") {
        const pending = pendingReset();
        if (pending?.email === address && pending.resendAt > Date.now()) {
          router.push("/recovery");
          return;
        }
        await check(client.emailOtp.requestPasswordReset({ email: address }));
        savePendingReset({ email: address, resendAt: Date.now() + 120_000 });
        code.current = null;
        router.push("/recovery");
        return;
      }
      if (mode === "recovery") {
        await check(
          client.emailOtp.checkVerificationOtp({
            email: address,
            otp: otp.parse(data.otp),
            type: "forget-password",
          }),
        );
        code.current = { email: address, otp: data.otp };
        router.push("/reset-password");
        return;
      }
      if (!code.current || code.current.email !== address) {
        router.replace("/forgot-password");
        return;
      }
      await check(
        client.emailOtp.resetPassword({
          email: address,
          otp: otp.parse(code.current.otp),
          password: password.parse(data.password),
        }),
      );
      code.current = null;
      savePendingReset(null);
      location.replace("/password-saved");
    },
  });
}
