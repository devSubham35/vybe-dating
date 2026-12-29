import type { dashboard } from "./service";
import type { action } from "./schemas/admin";
import type { z } from "zod";
export type Dashboard = Awaited<ReturnType<typeof dashboard>>;
export type Action = z.infer<typeof action>;
