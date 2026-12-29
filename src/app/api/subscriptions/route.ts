import * as service from "@/features/subscription/service";
import { api } from "@/lib/http";
export const GET = api(service.history, {});
export const PATCH = api(service.manage, { max: 5 });
