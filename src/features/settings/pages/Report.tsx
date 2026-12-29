"use client";
import { SubmitForm } from "@/components/shared/SubmitForm";
import { useRouter } from "next/navigation";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { reportForm, reasons } from "../schemas/settings";
import { Combo } from "@/components/shared/Combo";
import { Feedback } from "@/components/shared/Feedback";
import { Screen } from "@/components/shared/Screen";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useReport, useBlock } from "../hooks/useSettings";
export function Report({ target, done }: { target: string; done: boolean }) {
  const { field, error, watch, setValue, handleSubmit } = useValidatedForm(
      reportForm,
      { defaultValues: { target, reason: reasons[0], details: "" } },
    ),
    router = useRouter(),
    report = useReport(),
    block = useBlock();
  return done ? (
    <Feedback state="reported">
      <Button
        variant="outline"
        disabled={block.isPending}
        onClick={() =>
          block.mutate(
            { target },
            { onSuccess: () => router.replace("/discover") },
          )
        }
      >
        Block profile
      </Button>
    </Feedback>
  ) : (
    <div className="stack w-full">
      <Screen title="Report profile" mascot="quiz">
        <p>Choose a reason. Only our moderation team can see your report.</p>
        <SubmitForm
          pending={report.isPending}
          onSubmit={handleSubmit((data) =>
            report.mutate(data, {
              onSuccess: () => router.replace("/reported/" + target),
            }),
          )}
        >
          <Combo
            label="Reason"

            searchPlaceholder="Search reasons"
            options={reasons}
            value={[watch("reason")]}
            change={([v]) =>
              setValue("reason", v as (typeof reasons)[number], {
                shouldValidate: true,
              })
            }
          />
          {error("reason")}
          {error("target")}
          <label>
            Details (optional)
            <Textarea
              {...field("details")}
              placeholder="Describe what happened and when"
            />
            {error("details")}
          </label>
          <Button disabled={report.isPending}>Submit report</Button>
          <Button type="button" variant="ghost" onClick={() => router.back()}>
            Cancel
          </Button>
        </SubmitForm>
      </Screen>
    </div>
  );
}
