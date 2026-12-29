import { Skeleton } from "@/components/ui/skeleton";
import { Heart, ImageIcon, UserRound } from "lucide-react";

export type Layout =
  | "page"
  | "discover"
  | "explore"
  | "sentCards"
  | "person"
  | "cards"
  | "matches"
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

function Lines({ index = 0 }: { index?: number }) {
  return (
    <div className="min-w-0 space-y-2.5">
      <Skeleton
        className="h-3.5 max-w-40 bg-foreground/[0.13]"
        style={{ width: ["42%", "58%", "36%"][index % 3] }}
      />
      <Skeleton
        className="h-2.5 max-w-sm"
        style={{ width: ["78%", "65%", "88%"][index % 3] }}
      />
    </div>
  );
}

function Avatar({ large = false }: { large?: boolean }) {
  return (
    <Skeleton
      className={`grid shrink-0 place-items-center ${large ? "size-14" : "size-12"}`}
    >
      <UserRound className="size-1/2 text-foreground/15" strokeWidth={1.5} />
    </Skeleton>
  );
}

function Chips() {
  return (
    <div className="flex gap-2">
      <Skeleton className="h-7 w-20" />
      <Skeleton className="h-7 w-16" />
      <Skeleton className="h-7 w-24" />
    </div>
  );
}

function Portrait({ className }: { className: string }) {
  return (
    <Skeleton
      className={`grid place-items-center bg-foreground/[0.045] ${className}`}
    >
      <div className="absolute inset-0 bg-radial from-accent-foreground/[0.07] to-transparent to-70%" />
      <Heart
        className="size-12 -rotate-12 fill-accent-foreground/10 text-accent-foreground/25"
        strokeWidth={1.4}
      />
      <div className="absolute inset-x-4 bottom-5 space-y-3">
        <div className="h-5 w-2/5 rounded-full bg-foreground/15" />
        <div className="h-3 w-2/3 rounded-full bg-foreground/10" />
      </div>
    </Skeleton>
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
          <Avatar large={panels} />
          <div className="flex-1">
            <Lines index={i} />
          </div>
          {panels && <Skeleton className="size-3" />}
        </div>
      ))}
    </div>
  );
}

function Fields({ count = 3 }: { count?: number }) {
  return (
    <div className="stack">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className={i % 2 ? "h-3 w-28" : "h-3 w-20"} />
          <Skeleton className="h-[46px] rounded-xl border border-foreground/10 bg-foreground/[0.035]" />
        </div>
      ))}
    </div>
  );
}

function Rows({ count, toggle = false }: { count: number; toggle?: boolean }) {
  return (
    <div className="divide-y rounded-3xl border bg-card px-5">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center gap-4 py-5">
          <Skeleton className="size-10 rounded-xl" />
          <div className="flex-1">
            <Lines index={i} />
          </div>
          <Skeleton className={toggle ? "w-10 h-6" : "w-12 h-2.5"} />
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
        <div className="stack gap-5 sm:gap-6">
          <div
            className={
              layout === "explore"
                ? "stack gap-5 sm:gap-6"
                : "grid items-center gap-5 xl:grid-cols-[auto_minmax(0,1fr)] xl:gap-10"
            }
          >
            <Skeleton className="h-8 w-44 my-1 rounded-xl sm:h-10 bg-foreground/[0.13]" />
            <div className="grid gap-2 sm:gap-3 grid-cols-[1fr_6rem] md:grid-cols-[1fr_190px_6rem]">
              <Skeleton className="h-[46px] rounded-xl col-span-2 md:col-span-1" />
              <Skeleton className="h-[46px] rounded-xl" />
              <Skeleton className="h-[46px] rounded-xl" />
            </div>
          </div>
          {layout === "explore" ? (
            <>
              <Chips />
              <LoadingLayout layout="cards" />
            </>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)] gap-6">
              <LoadingLayout layout="person" />
              <div className="panel stack self-start gap-5">
                <div className="stack border-b pb-5">
                  <Skeleton className="h-5 w-32" />
                  <LoadingLayout layout="avatars" />
                </div>
                <div className="stack">
                  <Skeleton className="h-5 w-36" />
                  <People count={4} />
                </div>
              </div>
            </div>
          )}
        </div>
      );
    case "cards":
    case "sentCards":
      return (
        <div className="compact-profile-grid">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex aspect-[5/7] min-h-56 w-full min-w-0 flex-col justify-end gap-2 rounded-[20px] border bg-card pb-3"
            >
              <Skeleton className="ml-3 h-5 w-1/2" />
              <Skeleton className="ml-3 h-3 w-2/3" />
              <Skeleton className="ml-3 h-3 w-1/3" />
              {layout === "cards" && (
                <div className="flex justify-center gap-1 pt-2 sm:gap-4">
                  {[0, 1, 2].map((j) => (
                    <Skeleton key={j} className="size-10 rounded-full" />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      );
    case "matches":
      return (
        <div className="gridcards">
          {[0, 1, 2].map((i) => (
            <Portrait key={i} className="min-h-[30rem] rounded-3xl" />
          ))}
        </div>
      );
    case "person":
      return (
        <Portrait className="min-h-[clamp(32rem,69svh,42rem)] w-full rounded-3xl" />
      );
    case "avatars":
      return (
        <div className="row">
          {[0, 1, 2].map((i) => (
            <Avatar key={i} large />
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
                <Skeleton
                  key={width}
                  className={`h-12 rounded-2xl ${width} ${width.includes("self-end") ? "rounded-br-sm bg-accent-foreground/10" : "rounded-bl-sm"}`}
                />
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
              <Portrait key={i} className="w-2/5 aspect-[3/4] rounded-3xl" />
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
              <Skeleton className="h-10 w-3/4 rounded-xl sm:h-14" />
              <Skeleton className="h-10 w-4/5 rounded-xl sm:h-14" />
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
            <Portrait className="aspect-[4/5] rounded-3xl sm:max-md:aspect-square" />
            <div className="panel stack">
              <Lines />
              <Lines index={1} />
              <Chips />
            </div>
          </div>
        </div>
      );
    case "edit-profile":
      return (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="col-span-full flex items-center gap-4">
            <Skeleton className="size-16 rounded-full" />
            <Skeleton className="h-10 w-52 rounded-xl" />
          </div>
          <div className="panel stack">
            <Lines />
            <Fields count={4} />
          </div>
          <div className="panel stack">
            <Lines index={1} />
            <Chips />
            <Fields />
          </div>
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
                <Skeleton
                  key={i}
                  className="grid place-items-center aspect-square rounded-2xl"
                >
                  <ImageIcon className="text-foreground/20" />
                </Skeleton>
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
        <div className="stack">
          <Rows count={1} toggle />
          <Rows count={5} toggle />
        </div>
      );
    case "settings":
    case "notices":
    case "admin":
      return (
        <div className="stack">
          {layout === "admin" && <Skeleton className="h-10 w-1/2 rounded-xl" />}
          <Rows
            count={layout === "admin" ? 6 : 4}
            toggle={layout === "settings"}
          />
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
          <div className="panel grid gap-6 sm:grid-cols-2 lg:grid-cols-4 items-center py-9">
            <div className="flex items-center gap-3">
              <Avatar large />
              <div className="flex-1">
                <Lines />
              </div>
            </div>
            {[0, 1, 2].map((i) => (
              <div key={i} className="grid justify-items-center gap-3">
                <Skeleton className="size-6" />
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-2.5 w-24" />
              </div>
            ))}
          </div>
          <Skeleton className="h-10 w-52" />
          <LoadingLayout layout="plans" />
        </div>
      );
    case "billing":
      return (
        <div className="panel stack">
          <div className="flex items-center justify-between">
            <div className="w-1/2 space-y-4">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-7 w-4/5" />
            </div>
            <Skeleton className="size-16 bg-accent-foreground/[0.08]" />
          </div>
          <Lines />
          <Skeleton className="h-12 rounded-xl" />
        </div>
      );
    case "page":
      return (
        <div className="stack mx-auto w-full max-w-6xl p-5 md:p-10">
          <Skeleton className="h-10 w-2/5 max-w-60 rounded-xl" />
          <Lines />
          <Rows count={3} />
        </div>
      );
  }
}
