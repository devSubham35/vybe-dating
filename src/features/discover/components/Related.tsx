import Link from "next/link";
import { Pending } from "@/components/shared/Pending";
import { ArrowRight, Heart, MapPin, Zap } from "lucide-react";
import { useMatches } from "@/features/matches/hooks/useMatches";
import { useData } from "@/hooks/useApi";
import { API_ENDPOINTS as E } from "@/api/endpoints";
import type { Suggestions } from "../types";
export function Related() {
  const matches = useMatches(),
    nearby = useData<Suggestions>(E.EXPLORE.LIST, "?page=0&sort=Nearby");
  return (
    <aside className="stack min-w-0">
      <div className="divide-y rounded-3xl border bg-card px-5">
        <section className="stack py-5">
          <div className="row justify-between">
            <h2 className="flex items-center gap-2 text-lg tracking-tight">
              <Heart className="size-4 text-accent-foreground" />
              Your matches
            </h2>
            <Link href="/matches" className="text-primary text-sm">
              View all
            </Link>
          </div>
          <div className="row">
            {matches.isPending && <Pending layout="avatars" />}
            {matches.data?.slice(0, 3).map((m) => (
              <Link key={m.matchId} href={"/messages/" + m.matchId}>
                <img
                  src={m.person.images[0]}
                  alt={m.person.name}
                  className="size-14 rounded-full object-cover"
                />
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
        <section className="stack py-5">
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
              className="flex min-w-0 items-center gap-3 hover:text-accent-foreground"
            >
              <img
                src={p.images[0]}
                alt=""
                className="size-12 shrink-0 object-cover rounded-full"
              />
              <span className="truncate">
                {p.name}, {p.age}
                <br />
                <small>
                  {p.city}
                  {p.distance ? " · within " + p.distance + " km" : ""}
                </small>
              </span>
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
      <section className="grid gap-3 rounded-3xl border border-accent-foreground/20 bg-accent-foreground/5 p-5">
        <h2 className="flex items-center gap-2 text-lg tracking-tight">
          <Zap className="size-4 text-accent-foreground" />
          Boost your profile
        </h2>
        <p className="text-sm leading-relaxed">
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
