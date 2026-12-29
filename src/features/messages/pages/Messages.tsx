"use client";
import { Feedback } from "@/components/shared/Feedback";
import { useState } from "react";
import { Screen } from "@/components/shared/Screen";
import { Results, Pager } from "@/components/shared/Results";
import { useMatches } from "@/features/matches/hooks/useMatches";
import Link from "next/link";
export default function Messages() {
  const [page, setPage] = useState(0),
    query = useMatches(page);
  return (
    <Screen title="Messages" mascot="echo">
      <Results query={query}>
        {(rows) => (
          <>
            {!rows.length && <Feedback state="no-messages" embedded />}
            {rows.map((m) => (
              <Link
                className="panel row"
                key={m.matchId}
                href={"/messages/" + m.matchId}
              >
                <img
                  src={m.person.images[0]}
                  alt=""
                  className="size-14 rounded-full object-cover"
                />
                {m.person.name} →
              </Link>
            ))}
            <Pager {...{ page, setPage, count: rows.length }} />
          </>
        )}
      </Results>
    </Screen>
  );
}
