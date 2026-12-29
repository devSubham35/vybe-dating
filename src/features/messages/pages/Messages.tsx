"use client";
import { Feedback } from "@/components/shared/Feedback";
import { useEffect, useState } from "react";
import { format, isToday, isYesterday } from "date-fns";
import { ArrowRight, Search, SquarePen, X } from "lucide-react";
import { Results, Pager } from "@/components/shared/Results";
import { useMatches } from "@/features/matches/hooks/useMatches";
import Link from "next/link";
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
    <Inbox>
      <section className="hidden flex-col items-center justify-center gap-3 bg-radial from-accent-foreground/[0.055] to-transparent px-6 text-center lg:flex">
        <img src="/assets/mascots/echo.webp" alt="" className="mb-2 size-40" />
        <h2>Start a conversation</h2>
        <p className="max-w-xs text-sm leading-relaxed">
          Choose a conversation on the left or say hello to a new match.
        </p>
        <Link
          href="/matches"
          className="mt-2 flex items-center gap-2 text-sm font-semibold text-accent-foreground"
        >
          See matches <ArrowRight size={16} />
        </Link>
      </section>
    </Inbox>
  );
}
export function Inbox({
  active,
  children,
}: {
  active?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-inbox=""
      className="grid min-h-80 min-w-0 flex-1 grid-cols-1 grid-rows-1 overflow-hidden rounded-3xl border bg-card lg:h-[clamp(32rem,calc(100dvh-10rem),52rem)] lg:grid-cols-[clamp(17rem,30%,25rem)_minmax(0,1fr)]"
    >
      <div
        className={
          (active ? "hidden lg:flex" : "flex") +
          " min-h-0 min-w-0 flex-col lg:border-r"
        }
      >
        <div className="flex min-h-20 items-center justify-between px-5">
          <h1 className="text-[26px]">Messages</h1>
          <Link
            href="/matches"
            aria-label="Start a chat with a match"
            className="grid size-10 place-items-center rounded-full bg-accent-foreground/10 text-accent-foreground hover:bg-accent-foreground/20"
          >
            <SquarePen size={18} />
          </Link>
        </div>
        <Conversations active={active} />
      </div>
      {children}
    </div>
  );
}

function timestamp(date: string) {
  if (isToday(date)) return format(date, "p");
  return isYesterday(date) ? "Yesterday" : format(date, "MMM d");
}

export function Conversations({ active }: { active?: string }) {
  const [page, setPage] = useState(0);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(0);
      setSearch(input.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [input]);
  const query = useMatches(page, true, search);

  return (
    <>
      <div className="mx-4 mb-4 flex shrink-0 items-center gap-2.5 rounded-xl border bg-background/60 px-3.5 text-muted-foreground focus-within:border-ring">
        <Search size={17} aria-hidden />
        <input
          className="h-11 min-w-0 flex-1 text-foreground outline-none placeholder:text-muted-foreground md:text-sm"
          aria-label="Search conversations by name"
          placeholder="Search by name"
          maxLength={80}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        {input && (
          <button
            aria-label="Clear search"
            className="grid size-8 place-items-center"
            onClick={() => setInput("")}
          >
            <X size={16} />
          </button>
        )}
      </div>
      <div className="stack gap-1 overflow-auto px-2.5 pb-3">
        <Results query={query} layout="inbox">
          {(rows) => (
            <>
              {!rows.length &&
                (search ? (
                  <p role="status" className="py-8 text-center text-sm">
                    No conversations found
                  </p>
                ) : (
                  <Feedback state="no-messages" embedded />
                ))}
              {rows.map(({ matchId, person, preview, date }) => {
                const selected = matchId === active;
                const fresh = !selected && unread(matchId, preview?.unreadId);
                return (
                  <Link
                    className="flex min-w-0 items-center gap-3 rounded-2xl px-3 py-3.5 transition-colors hover:bg-foreground/5 hover:opacity-100 aria-[current=page]:bg-accent-foreground/10"
                    aria-current={selected ? "page" : undefined}
                    key={matchId}
                    href={"/messages/" + matchId}
                  >
                    <span className="relative shrink-0">
                      <img
                        src={person.images[0]}
                        alt=""
                        className="size-12 rounded-full object-cover"
                      />
                      {person.online && (
                        <span className="absolute bottom-0 right-0 size-3.5 rounded-full border-2 border-card bg-primary">
                          <span className="sr-only">Online</span>
                        </span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <strong className="truncate font-semibold">
                          {person.name}
                        </strong>
                        <time
                          dateTime={preview?.sentAt ?? date}
                          className={
                            "shrink-0 text-xs " +
                            (fresh
                              ? "text-accent-foreground"
                              : "text-muted-foreground")
                          }
                        >
                          {timestamp(preview?.sentAt ?? date)}
                        </time>
                      </span>
                      <span className="mt-1 flex items-center gap-2">
                        <span
                          className={
                            "flex-1 truncate text-sm " +
                            (fresh ? "font-medium" : "text-muted-foreground")
                          }
                        >
                          {preview?.text || "Start a conversation"}
                        </span>
                        {fresh && (
                          <span className="size-2 shrink-0 rounded-full bg-accent-foreground">
                            <span className="sr-only">Unread</span>
                          </span>
                        )}
                      </span>
                    </span>
                  </Link>
                );
              })}
              <Pager {...{ page, setPage, count: rows.length }} />
            </>
          )}
        </Results>
      </div>
    </>
  );
}
