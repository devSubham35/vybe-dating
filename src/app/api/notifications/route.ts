import * as service from "@/features/notifications/service";
import { api } from "@/lib/http";
export const GET = api(service.list, {});
export const PATCH = api(service.read, {});
