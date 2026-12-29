import { useState } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useData } from "@/hooks/useApi";
import { API_ENDPOINTS as E } from "@/api/endpoints";
import type { Suggestions } from "../types";
export function useDiscoverProfiles(explore: boolean) {
  const url = useSearchParams(),
    path = usePathname(),
    router = useRouter();
  const params = new URLSearchParams(url.toString()),
    [page, setPage] = useState(0);
  const sort = params.get("sort") || "Best matches";
  const query = useData<Suggestions>(
    explore ? E.EXPLORE.LIST : E.DISCOVER.LIST,
    `?page=${page}&${params}`,
  );
  function apply(next: URLSearchParams) {
    setPage(0);
    router.replace(path + "?" + next, { scroll: false });
  }
  function update(k: string, v: string) {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    apply(next);
  }
  return { query, apply, sort, update, params, page, setPage };
}
