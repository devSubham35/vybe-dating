import * as service from "@/features/matches/service";
import { api } from "@/lib/http";
export const GET = api(service.list, {});
export const DELETE = api(service.end, {});
