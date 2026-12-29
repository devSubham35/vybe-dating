import { useState } from "react";
import { Check, Search } from "lucide-react";
import { interestIcons } from "@/features/profile/interestIcons";
import { interestGroups, maxInterests } from "@/lib/constants";
import type { Profile } from "@/features/profile/types";
import { Input } from "@/components/ui/input";
import { GuidedLabel } from "@/components/shared/GuidedLabel";

type Interests = Profile["interests"];

export function InterestPicker({
  value,
  onChange,
}: {
  value: Interests;
  onChange: (next: Interests) => void;
}) {
  const [query, setQuery] = useState("");
  const [selectedOnly, setSelectedOnly] = useState(false);
  const count = value.length;
  const term = query.trim().toLowerCase();
  const groups = Object.entries(interestGroups)
    .map(([title, items]) => ({
      title,
      items: items.filter((item) =>
        selectedOnly
          ? value.includes(item)
          : item.toLowerCase().includes(term) ||
            title.toLowerCase().includes(term),
      ),
    }))
    .filter((group) => group.items.length);
  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 w-full">
        <span className="flex items-center justify-between gap-2">
          <span className="font-semibold">
            <GuidedLabel
              label="Interests"
              tip={`Choose 3 to ${maxInterests} interests. Search by activity or category, then tap a tile to select it. Open My picks to review or remove choices.`}
            />
          </span>
          <span
            role="status"
            className="text-sm tabular-nums text-muted-foreground"
          >
            {count < 3
              ? `Pick ${3 - count} more`
              : count === maxInterests
                ? "Limit reached"
                : "Selected"}
            <span className="ml-2 font-semibold text-accent-foreground">
              {count} / {maxInterests}
            </span>
          </span>
        </span>
      </legend>
      <div className="mb-3 flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search interests"
            placeholder="Search"
            className="rounded-xl pl-9"
            value={query}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.preventDefault();
            }}
            onChange={(event) => {
              setSelectedOnly(false);
              setQuery(event.target.value);
            }}
          />
        </div>
        <button
          type="button"
          aria-pressed={selectedOnly}
          disabled={!count && !selectedOnly}
          className="min-h-[46px] rounded-xl border bg-secondary px-3 text-sm font-medium disabled:opacity-50 aria-pressed:border-accent-foreground aria-pressed:text-accent-foreground"
          onClick={() => {
            setSelectedOnly(!selectedOnly);
            setQuery("");
          }}
        >
          My picks
        </button>
      </div>
      <div
        key={selectedOnly ? "picks" : "all:" + term}
        className="h-[clamp(14rem,38dvh,22rem)] space-y-5 overflow-y-auto overscroll-contain pr-2"
      >
        {groups.length === 0 && (
          <p className="py-8 text-center text-sm">
            No interests found. Try another search.
          </p>
        )}
        {groups.map(({ title, items }) => (
          <section key={title}>
            <h3 className="mb-2 text-sm font-medium text-muted-foreground">
              {title}
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {items.map((interest) => {
                const selected = value.includes(interest);
                const Icon = interestIcons[interest];
                return (
                  <button
                    key={interest}
                    type="button"
                    aria-pressed={selected}
                    disabled={!selected && count >= maxInterests}
                    onClick={() => {
                      if (selectedOnly && count === 1) setSelectedOnly(false);
                      onChange(
                        selected
                          ? value.filter((item) => item !== interest)
                          : [...value, interest],
                      );
                    }}
                    className="relative flex min-h-12 items-center gap-1.5 rounded-xl border bg-secondary px-2 py-2 text-left text-xs font-medium transition-colors enabled:hover:border-muted-foreground focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:opacity-45 aria-pressed:border-accent-foreground aria-pressed:bg-primary/10 aria-pressed:text-accent-foreground sm:min-h-20 sm:flex-col sm:justify-center sm:text-center sm:text-sm"
                  >
                    <Icon aria-hidden className="size-4 shrink-0 sm:size-5" />
                    <span className="min-w-0 [overflow-wrap:anywhere]">
                      {interest}
                    </span>
                    {selected && (
                      <Check
                        aria-hidden
                        className="absolute top-2 right-2 hidden size-3.5 sm:block"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </fieldset>
  );
}
