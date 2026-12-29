import { useValidatedForm } from "@/hooks/useValidatedForm";
import type { z } from "zod";
import { useState } from "react";
import { useSave } from "@/features/profile/hooks/useProfile";
import type { Profile } from "@/features/profile/types";
import { profile } from "@/features/profile/schemas/profile";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { fields, steps, type Step } from "../schemas/steps";
import type { Draft, SetupProps } from "../types";
import { API_ENDPOINTS as E } from "@/api/endpoints";
import { useData, useAction } from "@/hooks/useApi";
export const useDraft = () => useData<Draft>(E.ONBOARDING.DRAFT);
export function useSetup({ initial, step, editing }: SetupProps) {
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
  const form = useValidatedForm(schema, {
    defaultValues: {
      minAge: 18,
      maxAge: 45,
      km: 50,
      visible: true,
      photos: [],
      interests: [],
      genders: [],
      goal: "Long-term",
      ...initial.data,
    },
  });
  function locate() {
    if (!navigator.geolocation) return toast.error("Location unavailable");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        form.setValue("lat", +coords.latitude.toFixed(2), {
          shouldValidate: true,
        });
        form.setValue("lng", +coords.longitude.toFixed(2), {
          shouldValidate: true,
        });
        toast.success("Location updated");
      },
      () => toast.error("Allow location access to find people nearby."),
    );
  }
  function update(list: typeof photos) {
    setPhotos(list);
    form.setValue(
      "photos",
      list.map((v) => v.key),
      { shouldValidate: true },
    );
  }
  const submit = form.handleSubmit(
    async (data) => {
      try {
        if ("draft" in data) {
          await advance.mutateAsync({ step: step as Step, data: data.draft });
          router.push("/onboarding/" + next);
          return;
        }
        await save.mutateAsync(data);
        toast.success("Saved");
        router.replace(
          editing
            ? step === "prefs"
              ? "/settings/saved"
              : "/profile"
            : "/onboarding/ready",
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
    photos,
    update,
    locate,
    submit,
    index,
    busy: save.isPending || advance.isPending,
  };
}
