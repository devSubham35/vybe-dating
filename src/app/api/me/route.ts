import { api } from "@/lib/http";
export const GET = api(async (_id, _request, user) => user);
