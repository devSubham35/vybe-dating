import * as service from "@/features/settings/service";
import { api } from "@/lib/http";
export const POST = api(service.block, {});
export const DELETE = api(service.unblock, {});
