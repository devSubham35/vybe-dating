"use client";
import { Related } from "../components/Related";
import { useSettings } from "@/features/settings/hooks/useSettings";
import { useReview } from "@/features/likes/hooks/useLikes";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FunnelX, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { Results, Pager } from "@/components/shared/Results";
import { Pending } from "@/components/shared/Pending";
import { ProfileSort } from "../components/ProfileSort";
import { Button } from "@/components/ui/button";
import { Search } from "@/features/explore/components/Search";
import { interests } from "@/lib/constants";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useDiscoverProfiles } from "../hooks/useDiscoverProfiles";
import { PersonCard } from "../components/PersonCard";
import { Filters } from "../components/Filters";
import { ProfileSetup } from "@/features/onboarding/components/ProfileSetup";
export default function Discover({ explore = false }: { explore?: boolean }) {
  const { query, apply, sort, update, params, page, setPage } =
    useDiscoverProfiles(explore);
  const settings = useSettings();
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
  const filterCount = [...params.keys()].filter(
    (key) => !["q", "sort", "page"].includes(key),
  ).length;
  const searching = !!params.get("q") || filterCount > 0;
  function applyFilters(next: URLSearchParams) {
    for (const key of ["sort", "q"])
      if (params.has(key)) next.set(key, params.get(key)!);
    apply(next);
    set(false);
  }
  function clearSearch() {
    resetSearch((v) => v + 1);
    apply(new URLSearchParams());
  }
  return (
    <section className="grid min-w-0 grid-cols-1 gap-5 sm:gap-6">
      <div
        className={
          explore
            ? "stack gap-5 sm:gap-6"
            : "grid items-center gap-5 xl:grid-cols-[auto_minmax(0,1fr)] xl:gap-10"
        }
      >
        <header className="flex items-center justify-between gap-2">
          <h1 className="text-4xl sm:text-5xl">
            {explore ? "Explore" : "Discover"}
          </h1>
          {(explore ? params.get("q") : searching) && !!query.data?.length && (
            <button
              type="button"
              className="flex items-center gap-1.5 py-2 text-sm font-semibold text-accent-foreground hover:underline"
              onClick={clearSearch}
            >
              <X className="size-4" />
              Clear all
            </button>
          )}
        </header>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_190px_auto] gap-2 sm:gap-3 [&>form]:col-span-full md:[&>form]:col-span-1 [&>button]:!rounded-xl">
          <Search
            key={searchVersion}
            loading={query.isLoading}
            query={params.get("q") || ""}
            onSearch={(value) => update("q", value)}
          />
          <ProfileSort
            value={sort}
            onChange={(value) => update("sort", value)}
          />
          <div className="flex gap-2 sm:gap-3">
            <Dialog open={open} onOpenChange={set}>
              <DialogTrigger asChild>
                <Button className="min-h-[46px] rounded-xl" variant="outline">
                  <SlidersHorizontal />{" "}
                  <span className={explore ? "max-[400px]:sr-only" : undefined}>
                    Filters
                  </span>
                  {filterCount > 0 && (
                    <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
                      {filterCount}
                    </span>
                  )}
                </Button>
              </DialogTrigger>
              <DialogContent
                className="max-h-[92dvh] gap-0 overflow-y-auto overscroll-contain rounded-3xl bg-card p-0 sm:max-w-[34rem] [&>button]:grid [&>button]:size-8 [&>button]:place-items-center [&>button]:rounded-full [&>button]:bg-secondary"
                onOpenAutoFocus={(event) => {
                  event.preventDefault();
                  if (event.target instanceof HTMLElement)
                    event.target.querySelector("h2")?.focus();
                }}
              >
                <header className="px-4 pt-5 sm:px-6 sm:pt-6">
                  <DialogTitle
                    tabIndex={-1}
                    className="flex items-center gap-2.5 text-2xl font-bold outline-none"
                  >
                    <SlidersHorizontal className="size-5 text-accent-foreground" />
                    Filters
                  </DialogTitle>
                  <DialogDescription className="mt-2">
                    Leave age or distance blank to use your saved preferences.
                  </DialogDescription>
                </header>
                <Filters params={params} apply={applyFilters} />
              </DialogContent>
            </Dialog>
            {explore && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Clear filters"
                disabled={filterCount === 0}
                className="size-[46px] !rounded-xl enabled:text-accent-foreground"
                onClick={() => applyFilters(new URLSearchParams())}
              >
                <FunnelX aria-hidden />
              </Button>
            )}
          </div>
        </div>
      </div>
      {explore && (
        <div
          className="flex gap-2 overflow-x-auto pb-2"
          role="group"
          aria-label="Filter by interest"
        >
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
          <Link className="text-primary" href="/settings/security#privacy">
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
          <div className="grid min-w-0 gap-4">
            <Results query={query} layout={explore ? "cards" : "person"}>
              {(data) =>
                !data ? null : (
                  <>
                    {data.length ? (
                      <div
                        className={explore ? "compact-profile-grid" : "w-full"}
                      >
                        {data.slice(0, explore ? 20 : 1).map((p) => (
                          <PersonCard
                            featured={!explore}
                            compact={explore}
                            person={p}
                            key={p.id}
                          />
                        ))}
                      </div>
                    ) : (
                      <EmptyProfiles
                        searching={searching}
                        clearSearch={clearSearch}
                        editFilters={() => set(true)}
                      />
                    )}
                    {explore && (
                      <Pager {...{ page, setPage, count: data.length }} />
                    )}
                  </>
                )
              }
            </Results>
          </div>
          {!explore && <Related />}
        </div>
      )}
    </section>
  );
}

function EmptyProfiles({
  searching,
  clearSearch,
  editFilters,
}: {
  searching: boolean;
  clearSearch: () => void;
  editFilters: () => void;
}) {
  const review = useReview();
  return (
    <section className="flex flex-col items-center justify-center rounded-3xl border bg-card bg-[radial-gradient(ellipse_at_50%_24%,color-mix(in_srgb,var(--color-accent-foreground)_10%,transparent),transparent_52%)] px-5 py-10 text-center sm:min-h-[26rem]">
      <img
        alt=""
        src="/assets/mascots/scout.webp"
        className="mb-4 size-28 object-contain sm:size-36"
      />
      <h2 role="status" className="text-2xl sm:text-3xl">
        {searching ? "No matching profiles" : "No more profiles for now"}
      </h2>
      <p className="mt-2 max-w-sm text-sm leading-relaxed">
        {searching
          ? "Try a different search or clear your filters to see more people."
          : "Try a wider age range or distance to find more people."}
      </p>
      <div className="mt-6 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
        {searching && (
          <Button onClick={clearSearch}>
            <X />
            Clear search and filters
          </Button>
        )}
        <Button
          variant={searching ? "outline" : "default"}
          onClick={editFilters}
        >
          <SlidersHorizontal /> Edit filters
        </Button>
        {!searching && !review.isSuccess && (
          <Button
            variant="outline"
            disabled={review.isPending}
            onClick={() => review.mutate()}
          >
            <RotateCcw />{" "}
            {review.isPending
              ? "Checking profiles…"
              : "Revisit passed profiles"}
          </Button>
        )}
      </div>
      {!searching && review.isSuccess && (
        <p role="status" className="mt-4 text-sm">
          No passed profiles match your preferences.
        </p>
      )}
    </section>
  );
}
