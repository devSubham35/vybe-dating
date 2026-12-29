import { API_ENDPOINTS as E } from "@/api/endpoints";
import { useAction, useData } from "@/hooks/useApi";
import type { Match } from "../types";
export const useMatches = (page = 0) =>
  useData<Match[]>(E.MATCHES.LIST, "?page=" + page);
export const useUnmatch = () =>
  useAction<{ matchId: string }>(E.MATCHES.UNMATCH, "DELETE", [
    E.MATCHES.LIST,
    E.MESSAGES.CHAT,
  ]);
export const useMatch = (id: string) =>
  useData<Match[]>(E.MATCHES.LIST, "?matchId=" + encodeURIComponent(id));
