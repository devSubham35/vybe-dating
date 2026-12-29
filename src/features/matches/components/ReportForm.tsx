import { Flag, X } from "lucide-react";
import { SubmitForm } from "@/components/shared/SubmitForm";
import { Button } from "@/components/ui/button";
import { DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { reasons, reportForm } from "@/features/settings/schemas/settings";
import { useValidatedForm } from "@/hooks/useValidatedForm";

export function ReportForm({
  target,
  pending,
  failed,
  onSubmit,
  onCancel,
}: {
  target: string;
  pending: boolean;
  failed: boolean;
  onSubmit: (data: { target: string; reason: string }) => void;
  onCancel: () => void;
}) {
  const { field, error, handleSubmit } = useValidatedForm(reportForm, {
    defaultValues: { target, reason: reasons[0], details: "" },
  });
  return (
    <SubmitForm
      className="px-5 pb-5 sm:px-6 sm:pb-6"
      pending={pending}
      onSubmit={handleSubmit(onSubmit)}
    >
      <DialogDescription>
        Only our moderation team can see your report.
      </DialogDescription>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Reason</legend>
        <div className="divide-y overflow-hidden rounded-2xl border">
          {reasons.map((reason, index) => (
            <label
              key={reason}
              className="flex cursor-pointer flex-row items-center gap-3 px-4 py-3 hover:bg-foreground/5 has-checked:bg-accent-foreground/10"
            >
              <input
                {...field("reason")}
                type="radio"
                value={reason}
                autoFocus={index === 0}
                className="size-4 accent-accent-foreground"
              />
              {reason}
            </label>
          ))}
        </div>
        {error("reason")}
        {error("target")}
      </fieldset>
      <label>
        Details (optional)
        <Textarea
          {...field("details")}
          className="h-24 field-sizing-fixed resize-none overflow-y-auto rounded-xl"
          placeholder="Describe what happened and when"
        />
        {error("details")}
      </label>
      {failed && (
        <p role="alert" className="text-sm text-destructive dark:text-rose-400">
          Couldn’t submit your report. Please try again.
        </p>
      )}
      <div className="grid h-[46px] grid-cols-[1fr_1.5fr] gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          <X aria-hidden />
          Cancel
        </Button>
        <Button type="submit" variant="destructive">
          <Flag aria-hidden />
          {pending ? "Submitting…" : "Submit report"}
        </Button>
      </div>
    </SubmitForm>
  );
}
