import { z } from "zod";
export const match = z.object({ matchId: z.uuid() });
