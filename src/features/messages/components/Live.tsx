"use client";
import { useEffect, useState } from "react";
import { createRealtimeClient } from "@neon/realtime/client";
import { RealtimeProvider, useLiveQuery } from "@neon/realtime-react";
import { useQueryClient } from "@tanstack/react-query";
import { API_ENDPOINTS as E } from "@/api/endpoints";
import { useData, request } from "@/hooks/useApi";
import { usePathname } from "next/navigation";
import type { Live, TypingStream } from "../types";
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
function TypingSubscription({
  matchId,
  query,
}: {
  matchId: string;
  query: TypingStream["query"];
}) {
  const client = useQueryClient();
  const { data } = useLiveQuery(query, {
    refreshQuery: async () =>
      (await request<TypingStream>(E.MESSAGES.STREAM + "?matchId=" + matchId))
        .query,
  });
  const typing = data?.[0]?.typing;
  useEffect(() => {
    if (!typing) return;
    const typingAt = new Date(typing).toISOString();
    // Keep presence separate so it never changes the freshness of message history.
    client.setQueryData([E.MESSAGES.TYPING, matchId], typingAt);
  }, [client, matchId, typing]);
  return null;
}
function ActiveTyping({ matchId }: { matchId: string }) {
  const live = useData<TypingStream>(E.MESSAGES.STREAM, "?matchId=" + matchId);
  return live.data ? (
    <TypingSubscription matchId={matchId} query={live.data.query} />
  ) : null;
}
function Connection({ live }: { live: Live }) {
  const matchId = usePathname().match(/^\/messages\/([a-f0-9-]{36})$/i)?.[1];
  const [client] = useState(() => createRealtimeClient({ url: live.url }));
  return (
    <RealtimeProvider client={client}>
      <Subscription query={live.query} />
      {matchId && <ActiveTyping key={matchId} matchId={matchId} />}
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
