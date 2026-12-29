"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { Compass, Crown, Heart, LockKeyhole, Send, Star } from "lucide-react";
import { Results, Pager } from "@/components/shared/Results";
import { Button } from "@/components/ui/button";
import { PersonCard } from "@/features/discover/components/PersonCard";
import { useLikes } from "../hooks/useLikes";

function LikesPanel({ received, count }: { received: boolean; count: number }) {
  const locked = received && count > 0;
  const title = locked
    ? count === 1
      ? "1 person liked you"
      : `${count === 20 ? "20+" : count} people liked you`
    : received
      ? "No likes yet"
      : "You haven’t sent any likes yet";
  return (
    <section className="relative isolate grid min-h-96 items-center gap-7 overflow-hidden rounded-3xl border bg-card px-5 py-10 text-center md:grid-cols-2 md:gap-4 md:px-10 md:text-left xl:px-16">
      <div
        aria-hidden
        className="relative grid h-44 place-items-center md:order-last md:h-60"
      >
        <div className="absolute -z-10 size-[32rem] rounded-full bg-[radial-gradient(closest-side,var(--color-accent-foreground),transparent)] opacity-15" />
        {locked &&
          [-1, 1].map((side) => (
            <div
              key={side}
              className="absolute grid h-36 w-28 place-items-center rounded-2xl border bg-secondary shadow-xl md:h-44 md:w-32"
              style={{
                transform: `translateX(${side * 54}%) rotate(${side * 14}deg)`,
              }}
            >
              <LockKeyhole
                className="size-5 text-muted-foreground"
                style={{ transform: `translateX(${side * 1.75}rem)` }}
              />
            </div>
          ))}
        <div
          className={
            locked
              ? "relative grid h-40 w-32 place-items-center rounded-2xl border border-accent-foreground/40 bg-card shadow-xl md:h-52 md:w-40"
              : "relative"
          }
        >
          <img
            src={
              received
                ? "/assets/mascots/duo.webp"
                : "/assets/mascots/mello.webp"
            }
            alt=""
            className={locked ? "w-28 md:w-36" : "w-44 md:w-56"}
          />
          <Heart className="absolute -top-2 -right-3 size-8 rotate-12 fill-current text-accent-foreground" />
          <Heart className="absolute bottom-4 -left-3 size-5 -rotate-12 fill-current text-accent-foreground" />
        </div>
      </div>
      <div className="mx-auto flex max-w-sm flex-col items-center md:mx-0 md:items-start">
        {locked && (
          <span className="mb-3 flex items-center gap-2 text-sm font-semibold text-accent-foreground">
            <Crown aria-hidden className="size-4" />Y Pro
          </span>
        )}
        <h2 className="text-3xl sm:text-4xl">{title}</h2>
        <p className="mt-3 leading-relaxed">
          {locked
            ? "See who liked you before you match. Like someone back to start a conversation."
            : received
              ? "When someone likes your profile, you’ll see it here. Explore profiles while you wait."
              : "Tap the heart on a profile to send a like. If they like you back, you’ll match."}
        </p>
        <Button asChild className="mt-6">
          {locked ? (
            <Link href="/subscription#plans">
              <LockKeyhole aria-hidden />
              Unlock with Y Pro
            </Link>
          ) : (
            <Link href="/discover">
              <Compass aria-hidden />
              Discover people
            </Link>
          )}
        </Button>
      </div>
    </section>
  );
}

export default function Likes() {
  const sent = usePathname().endsWith("/sent");
  return (
    <section className="grid min-w-0 gap-6">
      <h1 className="sm:text-5xl">Likes</h1>
      <nav aria-label="Likes" className="flex gap-6 border-b sm:gap-8">
        {[
          { href: "/likes", label: "Received", Icon: Heart, active: !sent },
          { href: "/likes/sent", label: "Sent", Icon: Send, active: sent },
        ].map(({ href, label, Icon, active }) => (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className="-mb-px flex items-center gap-2 border-b-2 border-transparent px-2 pb-3 pt-2 font-semibold text-muted-foreground hover:text-foreground aria-[current=page]:border-accent-foreground aria-[current=page]:text-accent-foreground motion-safe:transition-colors"
          >
            <Icon aria-hidden className="size-4" />
            {label}
          </Link>
        ))}
      </nav>
      <LikeList key={String(sent)} received={!sent} />
    </section>
  );
}

function LikeList({ received }: { received: boolean }) {
  const [page, setPage] = useState(0);
  const query = useLikes(received ? "received" : "sent", page);
  return (
    <Results query={query} layout={received ? "cards" : "sentCards"}>
      {(data) => {
        if (data.locked || (!page && !data.people.length))
          return (
            <LikesPanel
              received={received}
              count={data.locked ? data.count : 0}
            />
          );
        return (
          <>
            {data.people.length ? (
              <div className="compact-profile-grid">
                {data.people.map((person) => (
                  <PersonCard
                    key={person.id}
                    person={person}
                    compact
                    actions={received}
                  >
                    <LikeBadge
                      received={received}
                      superLike={person.kind === "super"}
                    />
                  </PersonCard>
                ))}
              </div>
            ) : (
              <p>No more likes to show.</p>
            )}
            <Pager page={page} setPage={setPage} count={data.count} />
          </>
        );
      }}
    </Results>
  );
}

function LikeBadge({
  received,
  superLike,
}: {
  received: boolean;
  superLike: boolean;
}) {
  const Icon = superLike ? Star : Heart;
  const label = superLike
    ? received
      ? "Super Like"
      : "Super Like sent"
    : received
      ? "Likes you"
      : "Like sent";
  return (
    <span className="pointer-events-none absolute right-2 top-2 flex items-center gap-1.5 rounded-full bg-black/60 p-2 text-xs font-semibold backdrop-blur-md sm:left-3 sm:right-auto sm:top-3 sm:px-3">
      <Icon
        aria-hidden
        className={
          "size-4 fill-current " +
          (superLike ? "text-violet-300" : "text-[#d4ff45]")
        }
      />
      <span className="max-sm:sr-only">{label}</span>
    </span>
  );
}
