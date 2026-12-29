import * as service from "@/features/admin/service";
import { api } from "@/lib/http";
export const GET = api(service.dashboard, { admin: true });
export const POST = api(service.moderate, { admin: true });
