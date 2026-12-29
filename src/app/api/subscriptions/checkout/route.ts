import * as service from "@/features/subscription/service";
import { api } from "@/lib/http";
export const POST = api(service.checkout, { max: 5 });
