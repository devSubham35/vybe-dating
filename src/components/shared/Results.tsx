"use client";
import { Feedback } from "./Feedback";
import { Button } from "@/components/ui/button";
import type { UseQueryResult } from "@tanstack/react-query";
export function Results<T>({
  query,
  children,
}: {
  query: UseQueryResult<T>;
  children: (data: T) => React.ReactNode;
}) {
  if (query.isError)
    return (
      <div role="alert" className="panel stack">
        <img alt="" className="w-20" src="/assets/mascots/quiz.webp" />
        {query.error.message}
        <Button onClick={() => query.refetch()}>Try again</Button>
      </div>
    );
  if (!query.isSuccess) return <Feedback state="loading" embedded />;
  return children(query.data);
}
export function Pager({
  page,
  setPage,
  count,
}: {
  page: number;
  setPage: (n: number) => void;
  count: number;
}) {
  return page || count === 20 ? (
    <div className="row">
      <Button disabled={!page} onClick={() => setPage(page - 1)}>
        Previous
      </Button>
      {page + 1}
      <Button disabled={count < 20} onClick={() => setPage(page + 1)}>
        Next
      </Button>
    </div>
  ) : null;
}
