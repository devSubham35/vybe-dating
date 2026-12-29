import * as service from "@/features/settings/service";
import { api } from "@/lib/http";
export const POST = api(service.flag, { max: 10 });
