"use client";
import { useEffect, useState } from "react";
import { createRealtimeClient } from "@neon/realtime/client";
import { RealtimeProvider, useLiveQuery } from "@neon/realtime-react";
import { useQueryClient } from "@tanstack/react-query";
import { API_ENDPOINTS as E } from "@/api/endpoints";
import { useData, request } from "@/hooks/useApi";
import type { Live } from "../types";
const refresh = async () => (await request<Live>(E.MESSAGES.STREAM)).query;
function Subscription({ query }: { query: Live["query"] }) {
  const client = useQueryClient();
  const { data, status } = useLiveQuery(query, { refreshQuery: refresh });
  const revision = data?.[0]?.revision;
  useEffect(() => {
    if (revision !== undefined)
      for (const key of [
        E.MESSAGES.CHAT,
        E.NOTIFICATIONS.LIST,
        E.MATCHES.LIST,
        E.LIKES.LIST,
      ])
        void client.invalidateQueries({ queryKey: [key] });
  }, [revision, client]);
  return (
    <small
      data-realtime={status}
      className={status === "live" ? "text-primary" : ""}
    >
      {status === "live"
        ? "● Live"
        : status === "error"
          ? "Live updates unavailable"
          : "Connecting…"}
    </small>
  );
}
function Connection({ live }: { live: Live }) {
  const [client] = useState(() => createRealtimeClient({ url: live.url }));
  return (
    <RealtimeProvider client={client}>
      <Subscription query={live.query} />
    </RealtimeProvider>
  );
}
export function LiveStatus() {
  const live = useData<Live>(E.MESSAGES.STREAM);
  return live.data ? (
    <Connection live={live.data} />
  ) : live.isError ? (
    <small>Live updates unavailable</small>
  ) : null;
}
