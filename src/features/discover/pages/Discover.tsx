"use client";
import { Related } from "../components/Related";
import { useSettings } from "@/features/settings/hooks/useSettings";
import { useReview } from "@/features/likes/hooks/useLikes";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Screen } from "@/components/shared/Screen";
import { Feedback } from "@/components/shared/Feedback";
import { Results, Pager } from "@/components/shared/Results";
import { Pending } from "@/components/shared/Pending";
import { Combo } from "@/components/shared/Combo";
import { Button } from "@/components/ui/button";
import { Search } from "@/features/explore/components/Search";
import { interests } from "@/lib/constants";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { useDiscoverProfiles } from "../hooks/useDiscoverProfiles";
import { PersonCard } from "../components/PersonCard";
import { Filters } from "../components/Filters";
import { ProfileSetup } from "@/features/onboarding/components/ProfileSetup";
export default function Discover({ explore = false }: { explore?: boolean }) {
  const { query, apply, sort, update, params, page, setPage } =
    useDiscoverProfiles(explore);
  const settings = useSettings(),
    review = useReview();
  const [open, set] = useState(false);
  const [searchVersion, resetSearch] = useState(0);
  // Keep the toolbar mounted during subsequent searches and filter changes.
  const [initialized, setInitialized] = useState(false);
  const pending = query.isPending || settings.isPending;
  useEffect(() => {
    if (!pending) setInitialized(true);
  }, [pending]);
  if (!initialized && pending)
    return <Pending layout={explore ? "explore" : "discover"} />;
  if (query.data === null && settings.data?.visible !== false)
    return <ProfileSetup title={explore ? "Explore" : "Discover"} />;
  return (
    <Screen
      title={explore ? "Explore" : "Discover"}
      mascot={explore ? "roam" : "hop"}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[1fr_200px_auto] gap-2 [&>form]:col-span-full md:[&>form]:col-span-1">
        <Search
          key={searchVersion}
          loading={query.isLoading}
          query={params.get("q") || ""}
          onSearch={(value) => update("q", value)}
        />
        <Combo
          label="Sort profiles"
          searchPlaceholder="Search sorting options"
          options={["Best matches", "Nearby", "Recently active"]}
          value={[sort]}
          change={([s]) => update("sort", s)}
        />
        <Sheet open={open} onOpenChange={set}>
          <SheetTrigger asChild>
            <Button className="min-h-[46px]" variant="outline">
              <SlidersHorizontal /> Filters
            </Button>
          </SheetTrigger>
          <SheetContent
            side="bottom"
            className="p-6 max-h-[90svh] overflow-auto"
          >
            <div className="narrow">
              <SheetTitle>Filters</SheetTitle>
              <SheetDescription>
                Leave a field blank to use your preferences.
              </SheetDescription>
              <Filters
                params={params}
                apply={(next) => {
                  for (const key of ["sort", "q"])
                    if (params.has(key)) next.set(key, params.get(key)!);
                  apply(next);
                  set(false);
                }}
              />
            </div>
          </SheetContent>
        </Sheet>
      </div>
      {explore && (
        <div
          className="flex gap-2 overflow-x-auto pb-2"
          role="group"
          aria-label="Filter by interest"
        >
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              resetSearch((v) => v + 1);
              apply(new URLSearchParams());
            }}
          >
            Clear search and filters
          </Button>
          {interests.map((interest) => {
            const active = params.get("interest") === interest;
            return (
              <Button
                key={interest}
                size="sm"
                aria-pressed={active}
                variant={active ? "default" : "secondary"}
                onClick={() => update("interest", active ? "" : interest)}
              >
                {interest}
              </Button>
            );
          })}
        </div>
      )}
      {settings.data?.visible === false ? (
        <div className="panel stack">
          <h2>Discovery paused</h2>
          <p>You can still chat with existing matches.</p>
          <Link className="text-primary" href="/settings/privacy">
            Manage privacy →
          </Link>
        </div>
      ) : (
        <div
          className={
            explore
              ? ""
              : "grid lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)] gap-6 items-start"
          }
        >
          <Results query={query} layout={explore ? "cards" : "person"}>
            {(data) =>
              !data ? null : (
                <>
                  {data.length ? (
                    <div
                      className={
                        explore ? "gridcards" : "max-w-md mx-auto w-full"
                      }
                    >
                      {data.slice(0, explore ? 20 : 1).map((p) => (
                        <PersonCard person={p} key={p.id} />
                      ))}
                    </div>
                  ) : (
                    <Feedback state="empty" embedded>
                      <Button
                        disabled={review.isPending}
                        onClick={() => review.mutate()}
                      >
                        Revisit passed profiles
                      </Button>
                      <Button variant="outline" onClick={() => set(true)}>
                        Edit filters
                      </Button>
                    </Feedback>
                  )}
                  {explore && (
                    <Pager {...{ page, setPage, count: data.length }} />
                  )}
                </>
              )
            }
          </Results>
          {!explore && query.data && <Related />}
        </div>
      )}
    </Screen>
  );
}
