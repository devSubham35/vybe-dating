"use client";
import { Heart, MessageCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Results } from "@/components/shared/Results";
import { Pending } from "@/components/shared/Pending";
import { Button } from "@/components/ui/button";
import { useMatch } from "../hooks/useMatches";
import { useProfile } from "@/features/profile/hooks/useProfile";
export function Celebration({ id }: { id: string }) {
  const match = useMatch(id),
    me = useProfile();
  if (match.isPending || (match.data?.length && me.isPending))
    return <Pending layout="celebration" />;
  return (
    <Results query={match} layout="celebration">
      {([m]) =>
        !m ? (
          <Link href="/matches">Match unavailable. See matches →</Link>
        ) : (
          <section className="relative mx-auto grid max-w-3xl justify-items-center gap-5 py-6 text-center sm:py-12">
            <div className="relative flex w-full max-w-[27rem] justify-center py-6 before:absolute before:inset-0 before:rounded-full before:bg-accent-foreground/15 before:blur-3xl">
              {[me.data?.urls[0], m.person.images[0]].map(
                (src, i) =>
                  src && (
                    <img
                      key={i}
                      alt={i ? m.person.name : "You"}
                      src={src}
                      className={
                        "relative w-[42%] aspect-[4/5] object-cover rounded-3xl border-4 border-card shadow-xl " +
                        (i ? "rotate-[9deg] -ml-4" : "-rotate-[9deg]")
                      }
                    />
                  ),
              )}
              <span className="absolute bottom-5 grid size-16 place-items-center rounded-full border-4 border-background bg-primary text-black shadow-xl">
                <Heart className="size-7 fill-current" />
              </span>
            </div>
            <div className="relative space-y-3">
              <h1>
                It’s a <span className="text-accent-foreground">match!</span>
              </h1>
              <p className="break-words sm:text-lg">
                You and{" "}
                <strong className="text-foreground">{m.person.name}</strong>{" "}
                liked each other.
              </p>
            </div>
            <div className="mt-2 grid w-full max-w-xs gap-2">
              <Button className="h-13 !rounded-full text-base" asChild>
                <Link href={"/messages/" + id}>
                  <MessageCircle />
                  Send a message
                </Link>
              </Button>
              <Link
                className="flex min-h-11 items-center justify-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
                href="/discover"
              >
                Keep discovering <ArrowRight size={16} />
              </Link>
            </div>
          </section>
        )
      }
    </Results>
  );
}
