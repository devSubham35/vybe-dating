import { useValidatedForm } from "@/hooks/useValidatedForm";
import type { z } from "zod";
import { useEffect, useState, useTransition } from "react";
import { useSave, useUpload } from "@/features/profile/hooks/useProfile";
import { uploadForm } from "@/features/profile/schemas/upload";
import type { Profile } from "@/features/profile/types";
import { profile } from "@/features/profile/schemas/profile";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { fields, steps, type Step } from "../schemas/steps";
import type { Draft, SetupProps } from "../types";
import { API_ENDPOINTS as E } from "@/api/endpoints";
import { useData, useAction } from "@/hooks/useApi";
export const useDraft = () => useData<Draft>(E.ONBOARDING.DRAFT);

function matchesSavedStep(
  step: Step,
  saved: Draft["data"],
  submitted: Draft["data"],
) {
  const keys = Object.keys(fields[step].shape) as (keyof Profile)[];
  return keys.every((key) => {
    const before = saved[key];
    const after = submitted[key];
    if (typeof after === "string") return (before ?? "") === after.trim();
    if (Array.isArray(before) && Array.isArray(after)) {
      // Photo order determines the cover. Other selections are sets.
      return (
        before.length === after.length &&
        before.every((value, i) =>
          key === "photos"
            ? value === after[i]
            : after.some((item) => item === value),
        )
      );
    }
    return before === after;
  });
}

export function useSetup({
  initial,
  step,
  editing,
  embedded,
  onClose,
}: SetupProps) {
  const [navigating, startTransition] = useTransition();
  const uploader = useUpload();
  const [uploading, setUploading] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState("");
  const router = useRouter(),
    save = useSave(),
    advance = useAction<{ step: Step; data: unknown }>(
      E.ONBOARDING.DRAFT,
      "PATCH",
    );
  const [photos, setPhotos] = useState(
    initial.data.photos?.map((key, i) => ({ key, url: initial.urls[i] })) ?? [],
  );
  const index = steps.indexOf(step as Step);
  const next = steps[index + 1];
  const schema: z.ZodType<
    Profile | { draft: Partial<Profile> },
    Partial<Profile>
  > = !editing && next
    ? fields[step as Step].transform((draft) => ({ draft }))
    : profile;
  const defaultValues: Partial<Profile> = {
    preferredInterest: "Any",
    minAge: 18,
    maxAge: 45,
    km: 50,
    visible: true,
    photos: [],
    interests: [],
    genders: [],
    goal: "Long-term",
    ...initial.data,
  };
  const form = useValidatedForm(schema, { defaultValues });
  // Preferences submits the full profile, including interests edited in the dialog.
  const { setValue } = form;
  useEffect(() => {
    if (embedded && step === "prefs" && initial.data.interests)
      setValue("interests", initial.data.interests);
  }, [embedded, step, initial.data.interests, setValue]);
  const values = form.watch();
  const unchanged = (current: Partial<Profile>) =>
    editing &&
    steps.every((key) => matchesSavedStep(key, defaultValues, current));
  function update(list: typeof photos) {
    setUploadNotice("");
    setPhotos(list);
    form.setValue(
      "photos",
      list.map((v) => v.key),
      { shouldValidate: true },
    );
  }
  async function upload(files: File[]) {
    if (uploading || photos.length >= 6) return;
    setUploadNotice("");
    form.clearErrors("photos");
    const available = 6 - photos.length;
    const valid: File[] = [];
    const issues: string[] = [];
    for (const file of files) {
      const result = uploadForm.safeParse({ file });
      if (!result.success)
        issues.push(`${file.name}: ${result.error.issues[0].message}`);
      else valid.push(file);
    }
    const batch = valid.slice(0, available);
    if (valid.length > available)
      issues.push(
        `Skipped ${valid.length - available} extra. You can have up to 6 photos.`,
      );
    let nextPhotos = photos;
    try {
      for (const [index, file] of batch.entries()) {
        setUploading(`Uploading ${index + 1} of ${batch.length}…`);
        try {
          const photo = await uploader.uploadAsync(file);
          nextPhotos = [...nextPhotos, photo];
          update(nextPhotos);
        } catch {
          issues.push(`Could not upload ${file.name}.`);
        }
      }
    } finally {
      setUploadNotice(issues.join(" "));
      setUploading(null);
    }
  }
  const submit = form.handleSubmit(
    async (data) => {
      try {
        if ("draft" in data) {
          if (!matchesSavedStep(step as Step, initial.data, data.draft)) {
            await advance.mutateAsync({ step: step as Step, data: data.draft });
          }
          startTransition(() => router.push("/onboarding/" + next));
          return;
        }
        if (unchanged(data)) return;
        await save.mutateAsync(data);
        toast.success("Saved");
        if (embedded) {
          form.reset(data);
          onClose?.();
          return;
        }
        startTransition(() =>
          router.replace(
            editing
              ? step === "prefs"
                ? "/settings/saved"
                : "/profile"
              : "/onboarding/ready",
          ),
        );
      } catch {
        /* The shared mutation handler displays the API error. */
      }
    },
    (errors) => {
      if (!editing && !next) {
        const missing = steps.find(
          (k) => !fields[k].safeParse(form.getValues()).success,
        );
        if (missing && missing !== step) router.push("/onboarding/" + missing);
      }
      if (editing || !next) {
        const first = Object.values(errors)[0];
        if (first?.message) toast.error(first.message);
      }
    },
  );
  return {
    form,
    values,
    saveDisabled: unchanged(values),
    photos,
    update,
    upload,
    uploading,
    uploadNotice,
    cancel:
      onClose ??
      (() =>
        embedded
          ? form.reset(defaultValues)
          : startTransition(() =>
              router.push(step === "edit" ? "/profile" : "/settings"),
            )),
    submit,
    index,
    saving: save.isPending || advance.isPending,
    busy:
      form.formState.isSubmitting ||
      save.isPending ||
      advance.isPending ||
      navigating,
  };
}
