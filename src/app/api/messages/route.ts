import * as service from "@/features/messages/service";
import { api } from "@/lib/http";
export const GET = api(service.history, {});
export const POST = api(service.send, {});
export const PATCH = api(service.read, {});
