import { useData, useAction } from "@/hooks/useApi";
import { API_ENDPOINTS as E } from "@/api/endpoints";
import type { Notice } from "../types";
export const useNotifications = (page: number) =>
  useData<Notice[]>(E.NOTIFICATIONS.LIST, "?page=" + page);
export const useRead = () => useAction<void>(E.NOTIFICATIONS.READ, "PATCH");
