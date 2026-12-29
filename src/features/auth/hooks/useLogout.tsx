import { client, check } from "@/lib/auth/client";
import { useMutation } from "@tanstack/react-query";
import { inDemo } from "@/lib/demo/mode";
export function useLogout() {
  return useMutation({
    mutationFn: async () => {
      if (!inDemo) await check(client.signOut());
    },
    onSuccess: () => location.replace(inDemo ? "/demo?exit" : "/"),
  });
}
