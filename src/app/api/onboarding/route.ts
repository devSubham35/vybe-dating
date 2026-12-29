import { api } from "@/lib/http";
import { draft, advance } from "@/features/onboarding/service";
export const GET = api(draft);
export const PATCH = api(advance);
