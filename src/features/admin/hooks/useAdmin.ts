import { useData, useAction } from "@/hooks/useApi";
import { API_ENDPOINTS as E } from "@/api/endpoints";
import type { Dashboard, Action } from "../types";
export const useAdmin = (page: number) =>
  useData<Dashboard>(E.ADMIN.DASHBOARD, "?page=" + page);
export const useModerate = () => useAction<Action>(E.ADMIN.DASHBOARD);
