"use client";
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
          <section className="stack w-full text-center items-center pt-6">
            <img
              className="w-28 mascot"
              alt=""
              src="/assets/mascots/duo.webp"
            />
            <h1 className="text-primary">It’s a match!</h1>
            <p>You and {m.person.name} liked each other.</p>
            <div className="flex w-full max-w-xl py-5 justify-center">
              {[me.data?.urls[0], m.person.images[0]].map(
                (src, i) =>
                  src && (
                    <img
                      key={i}
                      alt=""
                      src={src}
                      className={
                        "w-[42%] aspect-[3/4] object-cover rounded-3xl border-4 border-background " +
                        (i ? "rotate-6 -ml-4" : "-rotate-6")
                      }
                    />
                  ),
              )}
            </div>
            <Button className="w-full" asChild>
              <Link href={"/messages/" + id}>Send a message</Link>
            </Button>
            <Link href="/discover">Keep discovering</Link>
          </section>
        )
      }
    </Results>
  );
}
