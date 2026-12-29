import { client, check } from "@/lib/auth/client";
import { useMutation } from "@tanstack/react-query";
export function useLogout() {
  return useMutation({
    mutationFn: () => check(client.signOut()),
    onSuccess: () => location.replace("/"),
  });
}
