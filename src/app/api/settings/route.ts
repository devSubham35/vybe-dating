import * as service from "@/features/settings/service";
import { api } from "@/lib/http";
export const GET = api(service.settings, {});
export const PATCH = api(service.update, {});
export const DELETE = api(service.erase, { max: 4 });
