import { limits, searchForm } from "./controls";
import { goals, interests, genders } from "@/lib/constants";
import { pagination } from "@/lib/http";
import { z } from "zod";
export const filter = pagination.extend({
  gender: z.enum(genders).optional(),
  online: z.literal("yes").optional(),
  goal: z.enum(goals).optional(),
  interest: z.enum(["Any", ...interests]).optional(),
  verified: z.literal("yes").optional(),
  q: searchForm.shape.q.default(""),
  sort: z
    .enum(["Best matches", "Nearby", "Recently active"])
    .default("Best matches"),
  ...limits,
});
