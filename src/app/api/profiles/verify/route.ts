import * as service from "@/features/profile/service";
import { api } from "@/lib/http";
export const POST = api(service.verify, {});
