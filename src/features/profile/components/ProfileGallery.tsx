import { useState } from "react";
import Link from "next/link";
import { differenceInYears, parseISO } from "date-fns";
import { BadgeCheck, BriefcaseBusiness, Images, MapPin } from "lucide-react";
import type { Self } from "../types";

export function ProfileGallery({ profile }: { profile: Self }) {
  const { urls, name, dob, city, profession, verification } = profile;
  const [index, setIndex] = useState(0);
  const active = index < urls.length ? index : 0;
  return (
    <section aria-label="Profile photos" className="grid min-w-0 gap-3">
      <div className="relative isolate flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-3xl bg-secondary p-5 text-white sm:max-md:aspect-square">
        <img
          src={urls[active]}
          alt={`${name}, photo ${active + 1}`}
          className="absolute inset-0 -z-20 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/95 via-black/5 to-transparent" />
        <div className="flex items-center justify-between gap-2">
          <span
            aria-live="polite"
            className="rounded-full bg-black/60 px-3 py-2 text-xs font-semibold tabular-nums backdrop-blur-sm"
          >
            {active + 1} / {urls.length}
          </span>
          <Link
            href="/profile/photos"
            className="flex items-center gap-2 rounded-full bg-black/60 px-3 py-2 text-sm font-medium backdrop-blur-sm"
          >
            <Images aria-hidden className="size-4" />
            Manage photos
          </Link>
        </div>
        <div className="mt-10 grid gap-2">
          <h2 className="text-3xl xl:text-4xl">
            {name}, {differenceInYears(new Date(), parseISO(dob))}
            {verification === "verified" && (
              <BadgeCheck
                aria-label="Verified"
                className="ml-2 inline size-6 fill-primary stroke-black"
              />
            )}
          </h2>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <span className="flex min-w-0 items-center gap-1.5 wrap-anywhere">
              <MapPin aria-hidden className="size-4 shrink-0" />
              {city}
            </span>
            <span className="flex min-w-0 items-center gap-1.5 wrap-anywhere">
              <BriefcaseBusiness aria-hidden className="size-4 shrink-0" />
              {profession}
            </span>
          </div>
        </div>
      </div>
      {urls.length > 1 && (
        <div className="grid grid-cols-6 gap-2">
          {urls.map((src, i) => (
            <button
              key={profile.photos[i]}
              type="button"
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={active === i}
              onClick={() => setIndex(i)}
              className="aspect-square overflow-hidden rounded-xl opacity-70 transition-opacity hover:opacity-100 aria-pressed:opacity-100 aria-pressed:ring-2 aria-pressed:ring-ring aria-pressed:ring-offset-2 aria-pressed:ring-offset-background"
            >
              <img alt="" src={src} className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
