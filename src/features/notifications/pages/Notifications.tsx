"use client";
import { useState } from "react";
import { Screen, Empty } from "@/components/shared/Screen";
import { Results, Pager } from "@/components/shared/Results";
import { useNotifications, useRead } from "../hooks/useNotifications";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import Link from "next/link";
export default function Notifications() {
  const [page, setPage] = useState(0),
    query = useNotifications(page),
    read = useRead();
  return (
    <Screen title="Notifications" mascot="chime">
      <Results query={query} layout="notices">
        {(rows) => (
          <>
            {!rows.length ? (
              <Empty>You’re all caught up.</Empty>
            ) : (
              <Button disabled={read.isPending} onClick={() => read.mutate()}>
                Mark all read
              </Button>
            )}
            {rows.map((n) => (
              <Link className="panel row" key={n.id} href={n.href}>
                {!n.seen && <span className="text-primary">●</span>}
                {n.body}
                <small>{format(n.createdAt, "PPp")}</small>
              </Link>
            ))}
            <Pager {...{ page, setPage, count: rows.length }} />
          </>
        )}
      </Results>
    </Screen>
  );
}
