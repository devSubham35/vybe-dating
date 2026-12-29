import * as service from "@/lib/storage";
import { api } from "@/lib/http";
export const POST = api(service.upload, { max: 12, status: 201 });
