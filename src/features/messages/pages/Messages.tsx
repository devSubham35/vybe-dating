"use client";
import { Feedback } from "@/components/shared/Feedback";
import { useState } from "react";
import { Screen } from "@/components/shared/Screen";
import { Results, Pager } from "@/components/shared/Results";
import { useMatches } from "@/features/matches/hooks/useMatches";
import Link from "next/link";
import { SquarePen } from "lucide-react";
function unread(matchId: string, id?: string | null) {
  if (!id) return false;
  try {
    return localStorage.getItem("vybe:seen:" + matchId) !== id;
  } catch {
    return true;
  }
}
export default function Messages() {
  return (
    <Screen title="Messages" mascot="echo">
      <Conversations />
    </Screen>
  );
}
export function Conversations({ active }: { active?: string }) {
  const [page, setPage] = useState(0),
    query = useMatches(page, true);
  return (
    <div className="stack min-w-0">
      <Link className="row text-sm font-semibold" href="/matches">
        <SquarePen size={18} /> Start a conversation
      </Link>
      <Results query={query} layout="inbox">
        {(rows) => (
          <>
            {!rows.length && <Feedback state="no-messages" embedded />}
            {rows.map((m) => (
              <Link
                className="panel flex items-center gap-3 min-w-0 aria-[current=page]:border-primary"
                aria-current={active === m.matchId ? "page" : undefined}
                key={m.matchId}
                href={"/messages/" + m.matchId}
              >
                <img
                  src={m.person.images[0]}
                  alt=""
                  className="size-14 rounded-full object-cover"
                />
                <span className="min-w-0 flex-1">
                  <strong className="block truncate">{m.person.name}</strong>
                  <small className="block truncate">
                    {m.preview?.text || "Start a conversation"}
                  </small>
                </span>
                {active !== m.matchId &&
                unread(m.matchId, m.preview?.unreadId) ? (
                  <span className="size-3 rounded-full bg-primary">
                    <span className="sr-only">Unread</span>
                  </span>
                ) : (
                  <span aria-hidden>→</span>
                )}
              </Link>
            ))}
            <Pager {...{ page, setPage, count: rows.length }} />
          </>
        )}
      </Results>
    </div>
  );
}
