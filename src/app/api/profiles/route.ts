import * as service from "@/features/profile/service";
import { api } from "@/lib/http";
export const GET = api(service.self, {});
export const PUT = api(service.save, {});
