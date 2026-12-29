import { createAuthClient } from "@neon/auth/next";
export const client = createAuthClient();
export async function check(
  result: PromiseLike<{ error: null | { message?: string } }>,
) {
  const { error } = await result;
  if (error) throw Error(error.message || "Authentication failed");
}
