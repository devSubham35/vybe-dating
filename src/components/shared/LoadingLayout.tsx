import { Skeleton } from "@/components/ui/skeleton";

export type Layout =
  | "page"
  | "discover"
  | "explore"
  | "person"
  | "cards"
  | "avatars"
  | "nearby"
  | "profile"
  | "edit-profile"
  | "setup"
  | "form"
  | "photos"
  | "fields"
  | "filters"
  | "settings"
  | "alerts"
  | "inbox"
  | "contact"
  | "chat"
  | "celebration"
  | "notices"
  | "billing"
  | "membership"
  | "plans"
  | "admin";

function Heading() {
  return (
    <div className="flex items-center justify-between gap-4 mb-3">
      <Skeleton className="h-10 md:h-14 w-2/5 max-w-72 rounded-xl" />
      <Skeleton className="size-20 md:size-28 rounded-full" />
    </div>
  );
}

function Lines() {
  return (
    <div className="flex-1 min-w-0 space-y-2">
      <Skeleton className="h-4 w-2/5 max-w-48" />
      <Skeleton className="h-3 w-4/5 max-w-sm" />
    </div>
  );
}

function People({
  count,
  panels = false,
}: {
  count: number;
  panels?: boolean;
}) {
  return (
    <div className="stack">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className={
            panels ? "panel flex items-center gap-3" : "flex items-center gap-3"
          }
        >
          <Skeleton
            className={panels ? "size-14 rounded-full" : "size-12 rounded-full"}
          />
          <Lines />
        </div>
      ))}
    </div>
  );
}

function Person() {
  return (
    <div className="stack rounded-3xl border bg-card p-3">
      <Skeleton className="w-full aspect-[4/5] max-h-[53svh] rounded-2xl" />
      <Lines />
      <div className="row">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="w-1/4 h-6 rounded-full" />
        ))}
      </div>
    </div>
  );
}

function Fields({ count = 3 }: { count?: number }) {
  return (
    <div className="stack">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-12 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

export function LoadingLayout({ layout }: { layout: Layout }) {
  switch (layout) {
    case "discover":
    case "explore":
      return (
        <div className="stack">
          <Skeleton className="h-10 w-48 rounded-xl sm:h-12" />
          <div className="grid gap-2 sm:gap-3 grid-cols-[1fr_6rem] md:grid-cols-[1fr_190px_6rem]">
            <Skeleton className="h-12 col-span-2 md:col-span-1" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
          {layout === "explore" ? (
            <>
              <Skeleton className="h-8 w-4/5 rounded-full" />
              <LoadingLayout layout="cards" />
            </>
          ) : (
            <div className="grid lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)] gap-6">
              <LoadingLayout layout="person" />
              <div className="stack">
                <div className="panel stack">
                  <Skeleton className="h-5 w-32" />
                  <LoadingLayout layout="avatars" />
                </div>
                <div className="panel stack">
                  <Skeleton className="h-5 w-36" />
                  <People count={4} />
                </div>
              </div>
            </div>
          )}
        </div>
      );
    case "cards":
      return (
        <div className="gridcards">
          {[0, 1, 2].map((i) => (
            <Person key={i} />
          ))}
        </div>
      );
    case "person":
      return (
        <div className="max-w-md mx-auto w-full">
          <Person />
        </div>
      );
    case "avatars":
      return (
        <div className="row">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="size-14 rounded-full" />
          ))}
        </div>
      );
    case "nearby":
      return <People count={4} />;
    case "contact":
      return <People count={1} />;
    case "inbox":
      return <People panels count={4} />;
    case "chat":
      return (
        <div className="stack">
          <div className="flex flex-col justify-end gap-4 h-[44svh] overflow-hidden">
            {["w-2/5", "w-3/5 self-end", "w-1/2", "w-1/3 self-end"].map(
              (width) => (
                <Skeleton key={width} className={"h-14 rounded-2xl " + width} />
              ),
            )}
          </div>
          <Skeleton className="w-56 max-w-full h-10" />
          <Skeleton className="h-12 rounded-xl" />
        </div>
      );
    case "celebration":
      return (
        <div className="stack w-full items-center pt-6">
          <Skeleton className="size-28 rounded-full" />
          <Skeleton className="w-2/3 h-12" />
          <div className="flex justify-center gap-2 w-full max-w-xl">
            {[0, 1].map((i) => (
              <Skeleton key={i} className="w-2/5 aspect-[3/4] rounded-3xl" />
            ))}
          </div>
          <Skeleton className="w-full h-12" />
        </div>
      );
    case "setup":
      return (
        <div className="stack">
          <Skeleton className="h-10 w-44" />
          <div className="grid md:grid-cols-2 items-center gap-8 py-6 md:py-16">
            <div className="stack">
              <Skeleton className="h-16 w-3/4" />
              <Skeleton className="h-16 w-4/5" />
              <Lines />
              <Skeleton className="h-12 w-44 rounded-xl" />
            </div>
            <Skeleton className="row-start-1 md:row-auto rounded-full aspect-square w-1/2 md:w-3/4 mx-auto" />
          </div>
          <Skeleton className="h-1" />
          <div className="grid md:grid-cols-3 gap-5">
            <Lines />
            <Lines />
            <Lines />
          </div>
        </div>
      );
    case "profile":
      return (
        <div className="grid gap-5 sm:gap-7">
          <div className="flex flex-wrap justify-between gap-4">
            <Skeleton className="h-12 w-52 rounded-xl" />
            <Skeleton className="h-12 w-64 rounded-xl" />
          </div>
          <div className="grid items-start gap-5 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] xl:gap-7">
            <Skeleton className="aspect-[4/5] rounded-3xl sm:max-md:aspect-square" />
            <div className="panel stack">
              <Lines />
              <Lines />
              <Skeleton className="h-12 w-2/3 rounded-xl" />
            </div>
          </div>
        </div>
      );
    case "edit-profile":
      return (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="col-span-full flex items-center gap-4">
            <Skeleton className="size-16 rounded-full" />
            <Skeleton className="h-10 w-52 rounded-xl" />
          </div>
          <Skeleton className="h-[30rem] rounded-3xl" />
          <Skeleton className="h-[30rem] rounded-3xl" />
          <Skeleton className="col-span-full h-12 w-56 justify-self-end rounded-xl" />
        </div>
      );
    case "form":
    case "photos":
      return (
        <div className="stack w-full">
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-10 w-2/3" />
          {layout === "photos" ? (
            <div className="grid grid-cols-3 gap-2 sm:gap-3 panel">
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="aspect-square rounded-2xl" />
              ))}
            </div>
          ) : (
            <Fields />
          )}
          <Skeleton className="h-12 rounded-xl" />
        </div>
      );
    case "fields":
      return <Fields />;
    case "filters":
      return <Fields count={1} />;
    case "alerts":
      return (
        <div className="grid gap-5">
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-124 rounded-3xl" />
        </div>
      );
    case "settings":
    case "notices":
    case "admin":
      return (
        <div className="stack">
          {layout === "admin" && <Skeleton className="h-12 w-1/2" />}
          {Array.from({ length: layout === "admin" ? 6 : 4 }, (_, i) => (
            <div key={i} className="panel flex gap-4 items-center">
              <Lines />
              <Skeleton
                className={
                  layout === "settings" ? "w-10 h-6 rounded-full" : "w-20 h-4"
                }
              />
            </div>
          ))}
        </div>
      );
    case "plans":
      return (
        <div className="gridcards">
          {[0, 1, 2].map((i) => (
            <LoadingLayout key={i} layout="billing" />
          ))}
        </div>
      );
    case "membership":
      return (
        <div className="grid gap-6">
          <Skeleton className="h-48 rounded-3xl sm:h-64 xl:h-72" />
          <Skeleton className="h-10 w-52" />
          <LoadingLayout layout="plans" />
        </div>
      );
    case "billing":
      return (
        <div className="panel stack">
          <Skeleton className="h-8 w-1/2" />
          <Lines />
          <Skeleton className="h-12 rounded-xl" />
        </div>
      );
    case "page":
      return (
        <div className="stack mx-auto w-full max-w-6xl p-5 md:p-10">
          <Heading />
          <Lines />
          <Skeleton className="h-48 rounded-3xl" />
        </div>
      );
  }
}
