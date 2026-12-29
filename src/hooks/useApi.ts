"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { inDemo } from "@/lib/demo/mode";
export async function request<T>(
  url: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  if (process.env.NODE_ENV === "development" && inDemo) {
    const { demoRequest } = await import("@/lib/demo/request");
    return (await demoRequest(url, method, body)) as T;
  }
  const form = body instanceof FormData;
  const r = await fetch(url, {
    method,
    headers: form ? {} : { "Content-Type": "application/json" },
    body: form ? body : JSON.stringify(body),
  });
  const json = await r.json().catch(() => null);
  if (!r.ok || !json)
    throw new Error(json?.error ?? "Service unavailable. Please try again.");
  return json.data;
}
export function useData<T>(url: string, params = "", enabled = true) {
  return useQuery({
    queryKey: [url, params],
    queryFn: () => request<T>(url + params),
    enabled,
  });
}
export function useAction<B, T = unknown>(
  url: string,
  method = "POST",
  refresh: string[] = [url],
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: B) => request<T>(url, method, body),
    onSuccess: async () => {
      await Promise.all(
        refresh.map((key) => client.invalidateQueries({ queryKey: [key] })),
      );
    },
  });
}
