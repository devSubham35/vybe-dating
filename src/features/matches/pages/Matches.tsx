"use client";
import { Feedback } from "@/components/shared/Feedback";
import { useState } from "react";
import Link from "next/link";
import { Screen } from "@/components/shared/Screen";
import { Results, Pager } from "@/components/shared/Results";
import { Button } from "@/components/ui/button";
import { PersonCard } from "@/features/discover/components/PersonCard";
import { useMatches } from "../hooks/useMatches";
import { format } from "date-fns";
export default function Matches() {
  const [page, setPage] = useState(0),
    query = useMatches(page);
  return (
    <Screen title="Matches" mascot="duo">
      <Results query={query} layout="cards">
        {(rows) => (
          <>
            {!rows.length && <Feedback state="no-matches" embedded />}
            <div className="gridcards">
              {rows.map(({ matchId, person, date }) => (
                <PersonCard
                  key={matchId}
                  matchId={matchId}
                  person={person}
                  actions={false}
                >
                  <small>Matched {format(date, "PP")}</small>
                  <Button asChild>
                    <Link href={"/messages/" + matchId}>Message</Link>
                  </Button>
                  <Link className="text-center" href={"/matches/" + matchId}>
                    View match
                  </Link>
                </PersonCard>
              ))}
            </div>
            <Pager {...{ page, setPage, count: rows.length }} />
          </>
        )}
      </Results>
    </Screen>
  );
}
