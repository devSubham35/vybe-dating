"use client";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { Screen, Empty } from "@/components/shared/Screen";
import { Results, Pager } from "@/components/shared/Results";
import { Button } from "@/components/ui/button";
import { PersonCard } from "@/features/discover/components/PersonCard";
import { useLikes } from "../hooks/useLikes";
export default function Likes() {
  const view = usePathname().endsWith("sent") ? "sent" : "received",
    router = useRouter(),
    [page, setPage] = useState(0),
    query = useLikes(view, page);
  return (
    <Screen title="Likes" mascot="hug">
      <div className="row">
        {["received", "sent"].map((v) => (
          <Button
            key={v}
            className="capitalize"
            variant={view === v ? "default" : "outline"}
            onClick={() => {
              router.push(v === "sent" ? "/likes/sent" : "/likes");
              setPage(0);
            }}
          >
            {v}
          </Button>
        ))}
      </div>
      <Results query={query} layout="cards">
        {(data) =>
          data.locked ? (
            <Button asChild>
              <Link href="/subscription">See who liked you with VYBE Pro</Link>
            </Button>
          ) : (
            <>
              {!data.count && <Empty>No likes yet.</Empty>}
              <div className="gridcards">
                {data.people.map((p) => (
                  <PersonCard
                    key={p.id}
                    person={p}
                    actions={view === "received"}
                  />
                ))}
              </div>
              <Pager {...{ page, setPage, count: data.count }} />
            </>
          )
        }
      </Results>
    </Screen>
  );
}
