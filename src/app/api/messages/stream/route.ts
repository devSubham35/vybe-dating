import * as service from "@/features/messages/service";
import { api } from "@/lib/http";
export const GET = api(service.stream, { freshSession: true });
