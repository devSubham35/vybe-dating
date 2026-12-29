import { identity } from "@/lib/auth/server";
import { api } from "@/lib/http";
export const GET = api(() => identity());
