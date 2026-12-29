"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Star,
  Heart,
  X,
  BadgeCheck,
  MapPin,
  BriefcaseBusiness,
  ArrowUpRight,
} from "lucide-react";
import { interestIcons } from "@/features/profile/interestIcons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProfileDrawer } from "./ProfileDrawer";
import { Safety } from "@/features/matches/components/Safety";
import { useDecision } from "@/features/likes/hooks/useLikes";
import type { Person } from "@/features/profile/types";
export function PersonCard({
  person: p,
  actions = true,
  featured = false,
  compact = false,
  matchId,
  children,
}: {
  person: Person;
  actions?: boolean;
  featured?: boolean;
  compact?: boolean;
  matchId?: string;
  children?: React.ReactNode;
}) {
  const like = useDecision(),
    router = useRouter(),
    [index, set] = useState(0),
    start = useRef(0),
    [dx, move] = useState(0);
  function decide(kind: "like" | "pass" | "super") {
    if (actions && !like.isPending)
      void like
        .mutateAsync({ kind, target: p.id })
        .then((result) => {
          if (result.matchId) router.push("/matches/" + result.matchId);
        })
        .catch(() => {
          /* The mutation cache displays API errors. */
        });
  }
  const swiped = useRef(false);
  const swipe = {
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      swiped.current = false;
      if (actions) {
        start.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    },
    onPointerMove: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.currentTarget.hasPointerCapture(e.pointerId))
        move(e.clientX - start.current);
    },
    onPointerCancel: () => move(0),
    onPointerUp: () => {
      swiped.current = Math.abs(dx) > 70;
      if (swiped.current) decide(dx > 0 ? "like" : "pass");
      move(0);
    },
  };
  const controls = actions && (
    <div
      className={
        compact
          ? "absolute inset-x-0 bottom-2.5 flex items-center justify-center gap-1 min-[380px]:gap-2.5 sm:bottom-4 sm:gap-4"
          : featured
            ? "row justify-center gap-5 pt-3"
            : "row justify-center"
      }
    >
      {(["pass", "super", "like"] as const).map((kind, i) => {
        const Icon = [X, Star, Heart][i];
        return (
          <Button
            size={compact ? "icon" : "default"}
            className={
              compact
                ? "size-10 !rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md hover:bg-white/25 sm:size-11 [&:nth-child(2)]:text-violet-200 last:border-transparent last:bg-primary last:text-black last:hover:bg-primary/90 last:[&_svg]:fill-current"
                : featured
                  ? "size-14 !rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md hover:bg-white/20 [&:nth-child(2)]:text-violet-300 last:size-16 last:border-transparent last:bg-primary last:text-black last:hover:bg-primary/90 last:[&_svg]:fill-current"
                  : "size-14 !rounded-full"
            }
            variant={i === 2 ? "default" : "secondary"}
            aria-label={["Pass", "Super Like", "Like"][i]}
            disabled={like.isPending}
            key={kind}
            onClick={() => decide(kind)}
          >
            <Icon className={compact ? "size-5" : "size-6"} />
          </Button>
        );
      })}
    </div>
  );
  if (compact)
    return (
      <Card className="relative isolate aspect-[5/7] min-h-56 w-full min-w-0 overflow-hidden rounded-[20px] bg-neutral-900 p-0 text-white">
        <ProfileDrawer person={p} asChild>
          <button
            type="button"
            aria-label={"View profile of " + p.name}
            {...(actions ? swipe : {})}
            onClick={(event) => {
              if (event.detail && swiped.current) event.preventDefault();
            }}
            className="group absolute inset-0 touch-pan-y text-left focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-ring"
          >
            <img
              draggable={false}
              src={p.images[0]}
              alt=""
              className="size-full object-cover object-[50%_30%] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.035]"
            />
            <span className="absolute inset-0 bg-linear-to-t from-black/95 via-black/65 via-35% to-transparent to-65% max-sm:to-75%" />
            <span
              className={
                actions
                  ? "absolute inset-x-2.5 bottom-[3.8rem] sm:inset-x-4 sm:bottom-[4.75rem]"
                  : "absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4"
              }
            >
              <span className="flex items-center gap-1 text-base/5 font-bold tracking-tight sm:text-xl/6">
                <span className="truncate">
                  {p.name}, {p.age}
                </span>
                {p.verified && (
                  <BadgeCheck
                    aria-label="Verified"
                    className="size-4 shrink-0 fill-primary text-black"
                  />
                )}
              </span>
              <span className="mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5 text-xs/4 text-white/90">
                {p.profession && (
                  <span className="flex min-w-0 items-center gap-1">
                    <BriefcaseBusiness className="size-3 shrink-0" aria-hidden />
                    <span className="truncate">{p.profession}</span>
                  </span>
                )}
                <span className="flex min-w-0 items-center gap-1">
                  <MapPin className="size-3 shrink-0" aria-hidden />
                  <span className="truncate">
                    {p.distance ? "Within " + p.distance + " km" : p.city}
                  </span>
                </span>
              </span>
            </span>
            {Math.abs(dx) > 35 && (
              <span className="absolute inset-x-0 top-1/3 text-center text-2xl font-black drop-shadow-lg">
                {dx > 0 ? "LIKE" : "PASS"}
              </span>
            )}
          </button>
        </ProfileDrawer>
        {children}
        <div className="absolute left-1.5 top-1.5 sm:left-auto sm:right-3 sm:top-3 [&_button]:!rounded-full [&_button]:bg-black/40 [&_button]:text-white [&_button]:backdrop-blur-md [&_button]:hover:bg-black/65">
          <Safety person={p} />
        </div>
        {controls}
      </Card>
    );
  return (
    <Card
      className={
        featured
          ? matchId
            ? "relative isolate min-h-[30rem] justify-end gap-3 overflow-hidden rounded-3xl bg-neutral-900 p-4 text-white"
            : "relative isolate gap-3 min-h-[clamp(32rem,69svh,42rem)] justify-end overflow-hidden rounded-3xl bg-neutral-900 p-5 text-white sm:p-7"
          : "p-3 gap-3 rounded-3xl min-w-0 overflow-hidden"
      }
    >
      <div
        className={
          featured
            ? "absolute inset-0 -z-10"
            : "relative rounded-2xl overflow-hidden text-white"
        }
      >
        <button
          className={
            featured
              ? "block size-full touch-pan-y focus-visible:outline-offset-[-4px]"
              : "block w-full touch-pan-y"
          }
          aria-label="Next photo"
          style={{
            transform: "translateX(" + dx + "px) rotate(" + dx / 18 + "deg)",
          }}
          {...swipe}
          onClick={() => set((index + 1) % p.images.length)}
        >
          <img
            draggable={false}
            src={p.images[index] || p.images[0]}
            alt={p.name}
            className={
              featured
                ? "size-full object-cover object-[63%_30%] sm:object-[50%_30%]"
                : "w-full aspect-[4/5] max-h-[53svh] object-cover"
            }
          />
        </button>
        {featured && (
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,.32),transparent_20%,transparent_32%,rgba(0,0,0,.72)_58%,#090909_98%)]" />
        )}
        <div className="absolute top-2 inset-x-3 flex gap-1 pointer-events-none">
          {p.images.map((_, i) => (
            <span
              key={i}
              className={
                "h-1 flex-1 rounded-full " +
                (index === i ? "bg-white" : "bg-white/40")
              }
            />
          ))}
        </div>
        {Math.abs(dx) > 35 && (
          <span className="absolute inset-x-4 top-16 font-black text-4xl pointer-events-none">
            {dx > 0 ? "LIKE" : "PASS"}
          </span>
        )}
        {!featured && (
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black to-transparent p-4 pt-16 pointer-events-none">
            <h2 className="row">
              {p.name}, {p.age}
              {p.verified && <BadgeCheck />}
              {p.online && (
                <span
                  className="size-2.5 rounded-full bg-primary"
                  role="img"
                  aria-label="Online"
                />
              )}
            </h2>
            {p.city}
            {p.distance ? " · within " + p.distance + " km" : ""} ·{" "}
            {p.profession}
          </div>
        )}
        {featured && p.online && (
          <div className="pointer-events-none absolute left-4 top-7 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-xs font-medium backdrop-blur-md">
            <span className="size-2 rounded-full bg-primary" />
            Online
          </div>
        )}
        <div
          className={
            featured
              ? "absolute right-4 top-7 [&_button]:!rounded-full [&_button]:bg-black/55 [&_button]:text-white [&_button]:backdrop-blur-md"
              : "absolute top-5 right-3 text-foreground"
          }
        >
          <Safety person={p} matchId={matchId} />
        </div>
      </div>

      {featured ? (
        <div className="pointer-events-none mt-52 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2
              className={
                matchId
                  ? "flex min-w-0 items-center gap-1.5 text-2xl"
                  : "flex min-w-0 items-center gap-2 text-3xl sm:text-4xl"
              }
            >
              <span className="truncate">
                {p.name}, {p.age}
              </span>
              {p.verified && (
                <BadgeCheck
                  aria-label="Verified"
                  className="size-6 shrink-0 fill-primary text-black"
                />
              )}
            </h2>
            <div className="pointer-events-auto shrink-0 [&_button]:min-h-11 [&_button]:min-w-11">
              <ProfileDrawer person={p}>
                <span
                  className={
                    "inline-flex size-10 items-center justify-center gap-1 rounded-full bg-black/40 text-sm text-white hover:bg-black/60 " +
                    (matchId ? "" : "min-[401px]:w-auto min-[401px]:px-3")
                  }
                >
                  <span className={matchId ? "sr-only" : "max-[400px]:sr-only"}>
                    View profile
                  </span>
                  <ArrowUpRight className="size-5" />
                </span>
              </ProfileDrawer>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/90">
            <span className="flex items-center gap-1.5">
              <MapPin size={15} />
              {p.city}
              {p.distance ? " · within " + p.distance + " km" : ""}
            </span>
            {p.profession && (
              <span className="flex items-center gap-1.5">
                <BriefcaseBusiness size={15} />
                {p.profession}
              </span>
            )}
          </div>
        </div>
      ) : (
        <ProfileDrawer person={p} />
      )}
      {!matchId && (
        <p
          className={
            featured
              ? "pointer-events-none line-clamp-2 break-words text-sm leading-relaxed text-white/90 sm:text-base"
              : "px-1 text-sm break-words"
          }
        >
          {p.bio}
        </p>
      )}
      <div
        className={
          featured
            ? "pointer-events-none row gap-2 text-xs"
            : "row text-xs gap-1"
        }
      >
        {p.interests.map((i) => {
          const Icon = interestIcons[i as keyof typeof interestIcons];
          return (
            <span
              key={i}
              className={
                featured
                  ? "inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5"
                  : "rounded-full border px-3 py-1"
              }
            >
              {featured && Icon && <Icon size={14} />}
              {i}
            </span>
          );
        })}
      </div>
      {p.kind === "super" && (
        <strong className="text-primary">Super Like</strong>
      )}
      {controls}
      {children}
    </Card>
  );
}
