import * as service from "@/features/discover/service";
import { api } from "@/lib/http";
export const GET = api(service.discover, {});
