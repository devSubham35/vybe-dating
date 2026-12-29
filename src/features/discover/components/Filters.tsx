"use client";
import { SubmitForm } from "@/components/shared/SubmitForm";
import { useTransition } from "react";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { filterForm } from "../schemas/controls";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Combo } from "@/components/shared/Combo";

import { useMembership } from "@/features/subscription/hooks/useSubscription";
export function Filters({
  params,
  apply,
}: {
  params: URLSearchParams;
  apply: (filters: URLSearchParams) => void;
}) {
  const paid = useMembership().data?.active;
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
          .parse(params.get("interest")),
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
          if (interest !== "Any") filters.set("interest", interest);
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
          <label key={k}>
            {["Min age", "Max age", "Radius (km)"][i]}
            <Input
              inputMode="numeric"
              {...field(k, { deps: k === "min" ? ["max"] : [] })}
              placeholder="Default"
            />
            {error(k)}
          </label>
        ))}
      </div>
      <div>
        Interest
        <Combo
          options={filterForm.shape.interest.options}
          value={[interest]}
          change={([v]) => setValue("interest", v as typeof interest)}
          label="Interest"
        />
      </div>
      <div>
        Interested in
        <Combo
          label="Interested in"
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
      {paid ? (
        <>
          <div>
            Relationship goal
            <Combo
              label="Relationship goal"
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
      ) : (
        <Link href="/subscription/plans" className="text-primary">
          Unlock goal and verified filters with Plus →
        </Link>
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
