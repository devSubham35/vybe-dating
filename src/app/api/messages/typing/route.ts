import * as service from "@/features/messages/service";
import { api } from "@/lib/http";
export const POST = api(service.typing, {});
