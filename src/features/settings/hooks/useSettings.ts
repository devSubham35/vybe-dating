import { useAction, useData } from "@/hooks/useApi";
import { API_ENDPOINTS as E } from "@/api/endpoints";
import type { Settings } from "../types";
const key = E.SETTINGS.SELF;
export const useSettings = () => useData<Settings>(key);
export const useAlerts = () =>
  useAction<
    Partial<Omit<Settings, "blocked" | "visible">> & { visible?: boolean }
  >(key, "PATCH", [key, E.PROFILE.SELF, E.DISCOVER.LIST, E.EXPLORE.LIST]);
export const useDelete = () =>
  useAction<{ password: string }>(key, "DELETE", []);
export const useBlock = (undo = false) =>
  useAction<{ target: string }>(E.SETTINGS.BLOCK, undo ? "DELETE" : "POST", [
    key,
    E.DISCOVER.LIST,
    E.EXPLORE.LIST,
    E.MATCHES.LIST,
    E.LIKES.LIST,
    E.MESSAGES.CHAT,
  ]);
export const useReport = () =>
  useAction<{ target: string; reason: string }>(E.SETTINGS.REPORT);
