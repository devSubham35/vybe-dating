import Link from "next/link";
import { Pending } from "@/components/shared/Pending";
import { Zap } from "lucide-react";
import { useMatches } from "@/features/matches/hooks/useMatches";
import { useData } from "@/hooks/useApi";
import { API_ENDPOINTS as E } from "@/api/endpoints";
import type { Suggestions } from "../types";
export function Related() {
  const matches = useMatches(),
    nearby = useData<Suggestions>(E.EXPLORE.LIST, "?page=0&sort=Nearby");
  return (
    <aside className="stack">
      <section className="panel stack">
        <div className="row justify-between">
          <h3>Your matches</h3>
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
          {matches.data?.length === 0 && <p>Mutual likes will appear here.</p>}
        </div>
      </section>
      <section className="panel stack">
        <div className="row justify-between">
          <h3>Nearby people</h3>
          <Link href="/explore?sort=Nearby" className="text-primary text-sm">
            See all
          </Link>
        </div>
        {nearby.isPending && <Pending layout="nearby" />}
        {nearby.data?.slice(0, 4).map((p) => (
          <Link
            key={p.id}
            href={"/explore?sort=Nearby&q=" + encodeURIComponent(p.name)}
            className="row flex-nowrap"
          >
            <img
              src={p.images[0]}
              alt=""
              className="size-12 object-cover rounded-full"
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
          <p>Try increasing your distance in preferences.</p>
        )}
      </section>
      <section className="panel stack">
        <Zap className="text-primary" />
        <h3>Boost your profile</h3>
        <p>Get priority in discovery for 30 minutes each week with Pro.</p>
        <Link href="/subscription" className="text-primary">
          View membership →
        </Link>
      </section>
    </aside>
  );
}
