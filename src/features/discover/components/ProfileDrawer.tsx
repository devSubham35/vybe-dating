"use client";

import { useState } from "react";
import {
  BadgeCheck,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { interestIcons } from "@/features/profile/interestIcons";
import type { Person } from "@/features/profile/types";

function Photos({ person: p }: { person: Person }) {
  const [index, setIndex] = useState(0);
  const count = p.images.length;
  if (!count) return null;
  const current = index % count;
  return (
    <div className="relative overflow-hidden rounded-2xl bg-secondary">
      <img
        src={p.images[current]}
        alt={p.name + ", photo " + (current + 1)}
        className="aspect-square max-h-[46dvh] w-full object-cover object-[50%_30%]"
      />
      {count > 1 && (
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between text-white">
          <span
            aria-live="polite"
            className="rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium tabular-nums"
          >
            {current + 1} / {count}
          </span>
          <div className="flex gap-2">
            {[-1, 1].map((step) => (
              <button
                key={step}
                type="button"
                aria-label={step < 0 ? "Previous photo" : "Next photo"}
                className="grid size-10 place-items-center rounded-full bg-black/60 hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-ring"
                onClick={() => setIndex((current + step + count) % count)}
              >
                {step < 0 ? (
                  <ChevronLeft size={20} />
                ) : (
                  <ChevronRight size={20} />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ProfileDrawer({
  person: p,
  children,
  asChild = false,
}: {
  person: Person;
  children?: React.ReactNode;
  asChild?: boolean;
}) {
  return (
    <Sheet>
      <SheetTrigger
        asChild={asChild}
        className={
          asChild
            ? undefined
            : "text-left px-1 font-semibold hover:text-primary"
        }
      >
        {children ?? "View profile →"}
      </SheetTrigger>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-full max-w-[30rem] gap-0 sm:max-w-[30rem] data-[state=open]:duration-300"
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b px-5 py-4 sm:px-6">
          <SheetTitle className="text-2xl font-bold">
            {p.name}, {p.age}
            {p.verified && (
              <BadgeCheck
                aria-label="Verified"
                className="ml-2 inline size-5 fill-primary text-black"
              />
            )}
          </SheetTitle>
          <SheetClose
            aria-label="Close profile"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X size={18} />
          </SheetClose>
        </header>
        <div className="min-h-0 space-y-5 overflow-y-auto overscroll-contain p-5 sm:p-6">
          <Photos person={p} />
          <SheetDescription className="flex flex-wrap gap-x-4 gap-y-2">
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
          </SheetDescription>
          {p.bio && <p className="leading-relaxed text-foreground">{p.bio}</p>}
          {p.goal && (
            <div className="flex w-fit items-center gap-2 rounded-2xl border border-accent-foreground/20 bg-accent-foreground/10 px-3 py-2 text-sm">
              <Heart
                aria-hidden
                className="size-4 shrink-0 fill-current text-accent-foreground"
              />
              <span>
                Looking for{" "}
                <strong className="text-accent-foreground">{p.goal}</strong>
              </span>
            </div>
          )}
          {!!p.interests.length && (
            <section className="border-t pt-5">
              <h3 className="mb-3 text-lg">Interests</h3>
              <ul className="flex flex-wrap gap-2">
                {p.interests.map((interest) => {
                  const Icon =
                    interestIcons[interest as keyof typeof interestIcons] ??
                    Sparkles;
                  return (
                    <li
                      key={interest}
                      className="flex items-center gap-2 rounded-full border bg-secondary px-3 py-2 text-sm"
                    >
                      <Icon size={15} className="text-accent-foreground" />
                      {interest}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          {p.prompt && (
            <section className="border-t pt-5">
              <h3 className="mb-2 text-lg">My ideal Sunday</h3>
              <p className="leading-relaxed">{p.prompt}</p>
            </section>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
