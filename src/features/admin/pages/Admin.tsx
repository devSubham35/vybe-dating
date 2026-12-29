"use client";
import { useState } from "react";
import { Results, Pager } from "@/components/shared/Results";
import { Button } from "@/components/ui/button";
import { Members } from "../components/Members";
import { useAdmin, useModerate } from "../hooks/useAdmin";
export default function Admin() {
  const [page, setPage] = useState(0),
    query = useAdmin(page),
    act = useModerate();
  return (
    <Results query={query} layout="admin">
      {(d) => (
        <section className="stack break-words">
          <h1>Moderation</h1>
          <p>
            {d.total} accounts · {d.pairs} lifetime matches · {d.pro} active
            subscriptions
          </p>
          <Members members={d.members} />
          <h2>Reports</h2>
          {d.flags.map((f) => (
            <div className="panel" key={f.sender + f.target}>
              {f.target} · {f.reason}{" "}
              <Button
                onClick={() =>
                  act.mutate({ op: "Resolve", sender: f.sender, id: f.target })
                }
              >
                Resolve
              </Button>
            </div>
          ))}
          <h2>Transactions</h2>
          {d.orders.map((o) => (
            <p key={o.id}>
              {o.id} · {o.userId} · ₹{o.amount / 100} ·{" "}
              {o.paidAt ? "Paid" : o.failedAt ? "Failed" : "Pending"}
            </p>
          ))}
          <h2>Contact inbox</h2>
          {d.inbox.map((i) => (
            <p key={i.id}>
              {i.email} · {i.body}
            </p>
          ))}
          <Pager
            {...{
              page,
              setPage,
              count: Math.max(
                d.orders.length,
                d.members.length,
                d.flags.length,
                d.inbox.length,
              ),
            }}
          />
        </section>
      )}
    </Results>
  );
}
