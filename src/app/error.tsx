"use client";
import { useTransition } from "react";
import Link from "next/link";
import { House, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { states } from "@/components/shared/Feedback";

export default function ErrorPage({ retry }: { retry: () => void }) {
  const [pending, startTransition] = useTransition();
  const [mascot, title, body, url] = states.error;
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-8 text-center">
      <section aria-labelledby="error-title" className="w-full max-w-md">
        <div className="relative isolate mx-auto mb-5 size-36 sm:size-44">
          <div className="absolute inset-6 -z-10 rounded-full bg-primary/15 blur-3xl" />
          <img
            className="mascot size-full object-contain"
            src={`/assets/mascots/${mascot}.webp`}
            alt=""
          />
        </div>
        <h1 id="error-title" className="text-2xl sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 text-balance text-muted-foreground">{body}</p>
        <div className="mx-auto mt-7 grid max-w-xs grid-cols-2 gap-3 max-[360px]:grid-cols-1">
          <Button disabled={pending} onClick={() => startTransition(retry)}>
            <RotateCw
              aria-hidden
              className={pending ? "motion-safe:animate-spin" : ""}
            />
            {pending ? "Retrying…" : "Try again"}
          </Button>
          <Button variant="outline" asChild>
            <Link href={url}>
              <House aria-hidden />
              Go home
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
