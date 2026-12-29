"use client";
import { Feedback } from "@/components/shared/Feedback";
import { useState } from "react";
import Link from "next/link";
import { MessageCircle, Heart, ChevronRight } from "lucide-react";
import { Results, Pager } from "@/components/shared/Results";
import { Button } from "@/components/ui/button";
import { PersonCard } from "@/features/discover/components/PersonCard";
import { useMatches } from "../hooks/useMatches";
import { format } from "date-fns";
export default function Matches() {
  const [page, setPage] = useState(0),
    query = useMatches(page);
  return (
    <section className="stack gap-6">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-4xl sm:text-5xl">Matches</h1>
        <img alt="" className="size-16" src="/assets/mascots/duo.webp" />
      </header>
      <Results query={query} layout="matches">
        {(rows) => (
          <>
            {!rows.length && <Feedback state="no-matches" embedded />}
            <div className="gridcards">
              {rows.map(({ matchId, person, date }) => (
                <PersonCard
                  featured
                  key={matchId}
                  matchId={matchId}
                  person={person}
                  actions={false}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={"/matches/" + matchId}
                      aria-label={"View match with " + person.name}
                      className="flex min-h-11 items-center gap-1 text-xs text-white/85 hover:underline"
                    >
                      <Heart
                        size={14}
                        className="fill-primary text-[#d4ff45]"
                      />
                      Matched {format(date, "d MMM")}
                      <ChevronRight size={14} />
                    </Link>
                    <Button asChild className="!rounded-full">
                      <Link href={"/messages/" + matchId}>
                        <MessageCircle />
                        Message
                      </Link>
                    </Button>
                  </div>
                </PersonCard>
              ))}
            </div>
            <Pager {...{ page, setPage, count: rows.length }} />
          </>
        )}
      </Results>
    </section>
  );
}
