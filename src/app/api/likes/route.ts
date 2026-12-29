import * as service from "@/features/likes/service";
import { api } from "@/lib/http";
export const GET = api(service.list, {});
export const POST = api(service.decide, {});
export const DELETE = api(service.review, { max: 5 });
