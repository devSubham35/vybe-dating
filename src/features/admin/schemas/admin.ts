import { z } from "zod";
export const action = z.object({
  id: z.uuid(),
  op: z.enum([
    "Suspend",
    "Restore",
    "Verify",
    "Reject",
    "Resolve",
    "Expire membership",
  ]),
  sender: z.uuid().optional(),
});
