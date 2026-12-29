"use client";
import { SubmitForm } from "@/components/shared/SubmitForm";
import { useTransition } from "react";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { filterForm } from "../schemas/controls";
import Link from "next/link";
import {
  BadgeCheck,
  ChevronRight,
  Crown,
  Mars,
  NonBinary,
  UsersRound,
  Venus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Combo } from "@/components/shared/Combo";
import { useProfile } from "@/features/profile/hooks/useProfile";

import { useMembership } from "@/features/subscription/hooks/useSubscription";
import { Pending } from "@/components/shared/Pending";
const genderIcons = {
  Everyone: UsersRound,
  Woman: Venus,
  Man: Mars,
  "Non-binary": NonBinary,
};
type FilterProps = {
  params: URLSearchParams;
  apply: (filters: URLSearchParams) => void;
};

export function Filters(props: FilterProps) {
  const profile = useProfile();
  const membership = useMembership();
  if (profile.isPending || membership.isPending)
    return (
      <div className="p-5">
        <Pending layout="filters" />
      </div>
    );
  return (
    <FilterFields
      {...props}
      paid={membership.data?.active}
      defaults={[
        profile.data?.minAge ?? 18,
        profile.data?.maxAge ?? 45,
        profile.data?.km ?? 50,
      ]}
      savedInterest={profile.data?.preferredInterest ?? "Any"}
    />
  );
}

function FilterFields({
  params,
  apply,
  savedInterest,
  defaults,
  paid,
}: FilterProps & {
  savedInterest: string;
  defaults: number[];
  paid?: boolean;
}) {
  const [navigating, startTransition] = useTransition();
  const { field, watch, setValue, error, handleSubmit } = useValidatedForm(
    filterForm,
    {
      defaultValues: {
        min: params.get("min") ?? "",
        max: params.get("max") ?? "",
        km: params.get("km") ?? "",
        interest: filterForm.shape.interest
          .catch("Any")
          .parse(params.get("interest") ?? savedInterest),
        gender: filterForm.shape.gender
          .catch("Everyone")
          .parse(params.get("gender")),
        goal: filterForm.shape.goal.catch("Any").parse(params.get("goal")),
        online: params.has("online"),
        verified: params.has("verified"),
      },
    },
  );
  const { interest, goal, online, verified } = watch();
  return (
    <SubmitForm
      className="min-w-0 grid-cols-1 gap-5 pt-5 [&_input]:rounded-xl [&_[role=combobox]]:rounded-xl"
      pending={navigating}
      onSubmit={handleSubmit(
        ({ min, max, km, interest, gender, goal, online, verified }) => {
          const filters = new URLSearchParams();
          for (const [key, value] of Object.entries({ min, max, km }))
            if (value !== undefined) filters.set(key, String(value));
          if (interest !== savedInterest) filters.set("interest", interest);
          if (paid && goal !== "Any") filters.set("goal", goal);
          if (paid && verified) filters.set("verified", "yes");
          if (gender !== "Everyone") filters.set("gender", gender);
          if (online) filters.set("online", "yes");
          startTransition(() => apply(filters));
        },
      )}
    >
      <div className="grid min-w-0 gap-5 px-4 sm:px-6">
        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-semibold">Interested in</legend>
          <div className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-4">
            {filterForm.shape.gender.options.map((option) => {
              const Icon = genderIcons[option];
              return (
                <label
                  key={option}
                  className="relative flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border bg-secondary text-xs font-semibold hover:border-muted-foreground has-checked:border-accent-foreground has-checked:bg-primary/10 has-checked:text-accent-foreground has-focus-visible:outline-2 has-focus-visible:outline-ring min-[420px]:min-h-16 min-[420px]:flex-col sm:text-sm"
                >
                  <input
                    type="radio"
                    {...field("gender")}
                    value={option}
                    className="absolute inset-0 size-full cursor-pointer opacity-0"
                  />
                  <Icon aria-hidden className="size-4 sm:size-5" />
                  {option}
                </label>
              );
            })}
          </div>
        </fieldset>
        <div className="grid grid-cols-[1fr_1fr_1.3fr] gap-2 sm:gap-3">
          {(["min", "max", "km"] as const).map((k, i) => (
            <label key={k} className="content-start max-[380px]:text-xs">
              {["Min age", "Max age", "Distance (km)"][i]}
              <Input
                inputMode="numeric"
                {...field(k, { deps: k === "min" ? ["max"] : [] })}
                placeholder={String(defaults[i])}
              />
              {error(k)}
            </label>
          ))}
        </div>
        <div className={paid ? "grid gap-4 min-[480px]:grid-cols-2" : "grid"}>
          <div className="grid gap-2 text-sm font-medium">
            Interest
            <Combo
              options={filterForm.shape.interest.options}
              value={[interest]}
              change={([v]) => setValue("interest", v as typeof interest)}
              label="Interest"
              searchPlaceholder="Search interests"
            />
          </div>
          {paid && (
            <div className="grid gap-2 text-sm font-medium">
              Relationship goal
              <Combo
                label="Relationship goal"
                searchPlaceholder="Search relationship goals"
                options={filterForm.shape.goal.options}
                value={[goal]}
                change={([v]) => setValue("goal", v as typeof goal)}
              />
            </div>
          )}
        </div>
        <div
          className={
            paid
              ? "grid gap-1 border-t pt-3 min-[480px]:grid-cols-2 min-[480px]:gap-4"
              : "grid border-t pt-3"
          }
        >
          <label className="flex min-h-11 cursor-pointer items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-emerald-500" />
              Online now
            </span>
            <Switch
              checked={online}
              onCheckedChange={(v) => setValue("online", v)}
            />
          </label>
          {paid && (
            <label className="flex min-h-11 cursor-pointer items-center justify-between">
              <span className="flex items-center gap-2">
                <BadgeCheck className="size-4 text-accent-foreground" />
                Verified only
              </span>
              <Switch
                checked={verified}
                onCheckedChange={(v) => setValue("verified", v)}
              />
            </label>
          )}
        </div>
        {paid === false && (
          <Button
            asChild
            variant="outline"
            className="h-auto justify-start gap-3 whitespace-normal border-accent-foreground/20 bg-accent-foreground/5 py-3 text-left text-accent-foreground"
          >
            <Link href="/subscription#plans">
              <Crown aria-hidden />
              <span>Unlock goal and verified filters with Plus</span>
              <ChevronRight aria-hidden className="ml-auto" />
            </Link>
          </Button>
        )}
      </div>
      <div className="sticky bottom-0 z-10 grid grid-cols-[auto_1fr] gap-3 border-t bg-card p-4 sm:px-6 sm:py-5">
        <Button
          variant="outline"
          type="button"
          onClick={() => startTransition(() => apply(new URLSearchParams()))}
        >
          Reset filters
        </Button>
        <Button>Apply filters</Button>
      </div>
    </SubmitForm>
  );
}
