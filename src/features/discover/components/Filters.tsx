"use client";
import { SubmitForm } from "@/components/shared/SubmitForm";
import { useTransition } from "react";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { filterForm } from "../schemas/controls";
import Link from "next/link";
import { Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Combo } from "@/components/shared/Combo";
import { useProfile } from "@/features/profile/hooks/useProfile";

import { useMembership } from "@/features/subscription/hooks/useSubscription";
import { Pending } from "@/components/shared/Pending";
type FilterProps = {
  params: URLSearchParams;
  apply: (filters: URLSearchParams) => void;
};

export function Filters(props: FilterProps) {
  const profile = useProfile();
  if (profile.isPending) return <Pending layout="filters" />;
  return (
    <FilterFields
      {...props}
      savedInterest={profile.data?.preferredInterest ?? "Any"}
    />
  );
}

function FilterFields({
  params,
  apply,
  savedInterest,
}: FilterProps & { savedInterest: string }) {
  const membership = useMembership();
  const paid = membership.data?.active;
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
  const { interest, gender, goal, online, verified } = watch();
  return (
    <SubmitForm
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
      <div className="grid grid-cols-3 gap-2">
        {(["min", "max", "km"] as const).map((k, i) => (
          <label key={k} className="content-start max-[380px]:text-xs">
            {["Min age", "Max age", "Radius (km)"][i]}
            <Input
              inputMode="numeric"
              {...field(k, { deps: k === "min" ? ["max"] : [] })}
              placeholder={["18", "45", "50"][i]}
            />
            {error(k)}
          </label>
        ))}
      </div>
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
      <div className="grid gap-2 text-sm font-medium">
        Interested in
        <Combo
          label="Interested in"
          searchPlaceholder="Search genders"
          options={filterForm.shape.gender.options}
          value={[gender]}
          change={([v]) => setValue("gender", v as typeof gender)}
        />
      </div>
      <label className="row">
        <Switch
          checked={online}
          onCheckedChange={(v) => setValue("online", v)}
        />
        Online now
      </label>
      {membership.isPending ? (
        <Pending layout="filters" />
      ) : paid ? (
        <>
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
          <label className="row">
            <Switch
              checked={verified}
              onCheckedChange={(v) => setValue("verified", v)}
            />
            Verified only
          </label>
        </>
      ) : null}
      {membership.isSuccess && !paid && (
        <Button
          asChild
          variant="outline"
          className="col-span-full h-auto whitespace-normal border-accent-foreground/30 py-2 text-center text-accent-foreground"
        >
          <Link href="/subscription/plans">
            <Crown aria-hidden />
            Unlock goal and verified filters with Plus
          </Link>
        </Button>
      )}

      <Button>Apply filters</Button>
      <Button
        variant="ghost"
        type="button"
        onClick={() => startTransition(() => apply(new URLSearchParams()))}
      >
        Reset filters
      </Button>
    </SubmitForm>
  );
}
