"use client";
import { useState } from "react";
import { Results, Pager } from "@/components/shared/Results";
import { useNotifications, useRead } from "../hooks/useNotifications";
import { Button } from "@/components/ui/button";
import { format, isToday, isYesterday } from "date-fns";
import {
  Bell,
  CheckCheck,
  ChevronRight,
  Crown,
  Heart,
  MessageCircle,
  Star,
} from "lucide-react";
import Link from "next/link";

function noticeIcon(href: string) {
  if (href.startsWith("/messages")) return MessageCircle;
  if (href.startsWith("/likes")) return Star;
  if (href.startsWith("/matches")) return Heart;
  if (href.startsWith("/subscription")) return Crown;
  return Bell;
}
export default function Notifications() {
  const [page, setPage] = useState(0),
    query = useNotifications(page),
    read = useRead();
  const unread = query.data?.some((n) => !n.seen);
  return (
    <section className="stack gap-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl sm:text-5xl">Notifications</h1>
        {unread && (
          <Button
            variant="outline"
            disabled={read.isPending}
            onClick={() => read.mutate()}
          >
            <CheckCheck className="text-accent-foreground" />
            Mark all read
          </Button>
        )}
      </header>
      <Results query={query} layout="notices">
        {(rows) => (
          <>
            {!rows.length && (
              <div className="panel grid justify-items-center gap-4 py-12">
                <img
                  className="size-28"
                  src="/assets/mascots/chime.webp"
                  alt=""
                />
                <h2>You’re all caught up.</h2>
              </div>
            )}
            <ul className="divide-y overflow-hidden rounded-3xl border bg-card empty:hidden">
              {rows.map((n) => {
                const Icon = noticeIcon(n.href);
                const date = isToday(n.createdAt)
                  ? "Today"
                  : isYesterday(n.createdAt)
                    ? "Yesterday"
                    : format(n.createdAt, "d MMM yyyy");
                return (
                  <li key={n.id}>
                    <Link
                      href={n.href}
                      className="flex items-center gap-3 p-4 hover:bg-muted focus-visible:outline-offset-[-3px] sm:gap-5 sm:p-6"
                    >
                      <span
                        className={
                          "grid size-11 shrink-0 place-items-center rounded-full " +
                          (n.seen
                            ? "bg-muted text-muted-foreground"
                            : "bg-accent-foreground/10 text-accent-foreground")
                        }
                      >
                        <Icon size={20} />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                        <span
                          className={
                            n.seen ? "text-muted-foreground" : "font-semibold"
                          }
                        >
                          {n.body}{" "}
                          {!n.seen && (
                            <span
                              aria-label="Unread"
                              className="ml-1 align-middle text-xs text-accent-foreground"
                            >
                              ●
                            </span>
                          )}
                        </span>
                        <time
                          dateTime={n.createdAt}
                          className="shrink-0 text-xs text-muted-foreground sm:text-sm"
                        >
                          {date} · {format(n.createdAt, "p")}
                        </time>
                      </span>
                      <ChevronRight
                        size={16}
                        className="shrink-0 text-muted-foreground"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Pager {...{ page, setPage, count: rows.length }} />
          </>
        )}
      </Results>
    </section>
  );
}
