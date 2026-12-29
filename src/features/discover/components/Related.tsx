import Link from "next/link";
import { Pending } from "@/components/shared/Pending";
import { ArrowRight, ChevronRight, Heart, MapPin, Zap } from "lucide-react";
import { useMatches } from "@/features/matches/hooks/useMatches";
import { useData } from "@/hooks/useApi";
import { API_ENDPOINTS as E } from "@/api/endpoints";
import type { Suggestions } from "../types";
export function Related() {
  const matches = useMatches(),
    nearby = useData<Suggestions>(E.EXPLORE.LIST, "?page=0&sort=Nearby");
  return (
    <aside className="stack min-w-0">
      <div className="stack">
        <section className="panel stack">
          <div className="row justify-between">
            <h2 className="flex items-center gap-2 text-lg tracking-tight">
              <Heart className="size-4 text-accent-foreground" />
              Your matches
            </h2>
            <Link href="/matches" className="text-primary text-sm">
              View all
            </Link>
          </div>
          <div className="flex flex-wrap gap-4">
            {matches.isPending && <Pending layout="avatars" />}
            {matches.data?.slice(0, 3).map((m) => (
              <Link
                key={m.matchId}
                href={"/messages/" + m.matchId}
                className="grid w-16 justify-items-center gap-2 text-sm hover:text-accent-foreground"
              >
                <img
                  src={m.person.images[0]}
                  alt=""
                  className="size-14 rounded-full object-cover ring-1 ring-accent-foreground/50 ring-offset-2 ring-offset-card"
                />
                <span className="max-w-full truncate">{m.person.name}</span>
              </Link>
            ))}
            {matches.data?.length === 0 && (
              <p className="text-sm">
                When you both like each other, you’ll see your match here.
              </p>
            )}
            {matches.isError && (
              <button
                className="text-sm underline"
                onClick={() => matches.refetch()}
              >
                Retry loading matches
              </button>
            )}
          </div>
        </section>
        <section className="panel stack">
          <div className="row justify-between">
            <h2 className="flex items-center gap-2 text-lg tracking-tight">
              <MapPin className="size-4 text-accent-foreground" />
              Nearby people
            </h2>
            <Link href="/explore?sort=Nearby" className="text-primary text-sm">
              See all
            </Link>
          </div>
          {nearby.isPending && <Pending layout="nearby" />}
          {nearby.data?.slice(0, 4).map((p) => (
            <Link
              key={p.id}
              href={"/explore?sort=Nearby&q=" + encodeURIComponent(p.name)}
              className="group -mx-2 -my-1 flex min-w-0 items-center gap-3 rounded-xl px-2 py-1 hover:bg-muted hover:text-accent-foreground"
            >
              <img
                src={p.images[0]}
                alt=""
                className="size-11 shrink-0 object-cover rounded-2xl"
              />
              <span className="flex-1 truncate font-semibold">
                {p.name}, {p.age}
                <br />
                <small className="font-normal">{p.city}</small>
              </span>
              {p.distance ? (
                <small className="text-xs tabular-nums">
                  Within {p.distance} km
                </small>
              ) : null}
              <ChevronRight className="size-4 text-muted-foreground group-hover:text-accent-foreground" />
            </Link>
          ))}
          {nearby.data?.length === 0 && (
            <p className="text-sm">
              No one nearby yet.{" "}
              <Link
                href="/profile#preferences"
                className="underline underline-offset-4 hover:text-foreground"
              >
                Adjust your distance
              </Link>
            </p>
          )}
          {nearby.isError && (
            <button
              className="self-start text-sm underline"
              onClick={() => nearby.refetch()}
            >
              Retry loading nearby people
            </button>
          )}
        </section>
      </div>
      <section className="relative grid gap-3 rounded-3xl border border-accent-foreground/20 bg-gradient-to-br from-accent-foreground/10 to-card p-5">
        <img
          src="/assets/mascots/onyx.webp"
          alt=""
          className="absolute top-1/2 right-3 hidden size-24 -translate-y-1/2 object-contain sm:block"
        />
        <h2 className="flex items-center gap-2 text-lg tracking-tight">
          <Zap className="size-4 text-accent-foreground" />
          Boost your profile
        </h2>
        <p className="text-sm leading-relaxed sm:pr-24">
          Get priority in discovery for 30 minutes each week with Pro.
        </p>
        <Link
          href="/subscription"
          className="inline-flex items-center gap-2 justify-self-start text-sm font-semibold text-accent-foreground hover:underline"
        >
          View subscription <ArrowRight className="size-4" />
        </Link>
      </section>
    </aside>
  );
}
