"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Star, Heart, X, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Safety } from "@/features/matches/components/Safety";
import { useDecision } from "@/features/likes/hooks/useLikes";
import type { Person } from "@/features/profile/types";
export function PersonCard({
  person: p,
  actions = true,
  matchId,
  children,
}: {
  person: Person;
  actions?: boolean;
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
  return (
    <Card className="p-3 gap-3 rounded-3xl min-w-0 overflow-hidden">
      <div className="relative rounded-2xl overflow-hidden text-white">
        <button
          className="block w-full touch-pan-y"
          aria-label="Next photo"
          style={{
            transform: "translateX(" + dx + "px) rotate(" + dx / 18 + "deg)",
          }}
          onPointerDown={(e) => {
            if (actions) {
              start.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
            }
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId))
              move(e.clientX - start.current);
          }}
          onPointerCancel={() => move(0)}
          onPointerUp={() => {
            if (Math.abs(dx) > 70) decide(dx > 0 ? "like" : "pass");
            move(0);
          }}
          onClick={() => set((index + 1) % p.images.length)}
        >
          <img
            draggable={false}
            src={p.images[index] || p.images[0]}
            alt={p.name}
            className="w-full aspect-[4/5] max-h-[53svh] object-cover"
          />
        </button>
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
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black to-transparent p-4 pt-16 pointer-events-none">
          <h2 className="row">
            {p.name}, {p.age}
            {p.verified && <BadgeCheck />}
            {p.online && (
              <span
                className="size-2.5 rounded-full bg-primary"
                title="Online"
              />
            )}
          </h2>
          {p.city}
          {p.distance ? " · within " + p.distance + " km" : ""} · {p.profession}
        </div>
        <div className="absolute top-5 right-3 text-foreground">
          <Safety matchId={matchId} id={p.id} name={p.name} />
        </div>
      </div>
      <Dialog>
        <DialogTrigger className="text-left px-1 font-semibold hover:text-primary">
          View profile →
        </DialogTrigger>
        <DialogContent className="max-h-[85svh] overflow-auto">
          <DialogTitle>
            {p.name}, {p.age}
          </DialogTitle>
          <DialogDescription>
            {p.city} · {p.profession} · {p.goal}
          </DialogDescription>
          <p>{p.bio}</p>
          {p.prompt && <div>My ideal Sunday · {p.prompt}</div>}
          <div className="grid grid-cols-2 gap-2">
            {p.images.map((src) => (
              <img
                alt={p.name}
                key={src}
                src={src}
                className="aspect-[4/5] object-cover rounded-xl"
              />
            ))}
          </div>
          {p.interests.join(" · ")}
        </DialogContent>
      </Dialog>
      <p className="px-1 text-sm break-words">{p.bio}</p>
      <div className="row text-xs gap-1">
        {p.interests.map((i) => (
          <span key={i} className="rounded-full border px-3 py-1">
            {i}
          </span>
        ))}
      </div>
      {p.kind === "super" && (
        <strong className="text-primary">Super Like</strong>
      )}
      {actions && (
        <div className="row justify-center">
          {(["pass", "super", "like"] as const).map((kind, i) => {
            const Icon = [X, Star, Heart][i];
            return (
              <Button
                className="size-14 [&_svg]:size-6 !rounded-full"
                variant={i === 2 ? "default" : "secondary"}
                aria-label={["Pass", "Super Like", "Like"][i]}
                disabled={like.isPending}
                key={kind}
                onClick={() => decide(kind)}
              >
                <Icon />
              </Button>
            );
          })}
        </div>
      )}
      {children}
    </Card>
  );
}
