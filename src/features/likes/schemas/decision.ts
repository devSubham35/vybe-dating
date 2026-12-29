import { z } from "zod";
export const target = z.object({ target: z.uuid() });
export const decision = target.extend({
  kind: z.enum(["like", "super", "pass"]),
});
