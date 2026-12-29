import { useData, useAction } from "@/hooks/useApi";
import { API_ENDPOINTS as E } from "@/api/endpoints";
import type { Decision, Likes } from "../types";
export const useLikes = (view: string, page: number) =>
  useData<Likes>(E.LIKES.LIST, `?view=${view}&page=${page}`);
export const useDecision = () =>
  useAction<Decision, { matched: boolean; matchId?: string }>(
    E.LIKES.DECIDE,
    "POST",
    [E.LIKES.LIST, E.DISCOVER.LIST, E.EXPLORE.LIST, E.MATCHES.LIST],
  );
export const useReview = () =>
  useAction<void>(E.LIKES.DECIDE, "DELETE", [
    E.LIKES.LIST,
    E.DISCOVER.LIST,
    E.EXPLORE.LIST,
  ]);
