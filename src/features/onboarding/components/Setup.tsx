"use client";
import { SubmitForm } from "@/components/shared/SubmitForm";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Combo } from "@/components/shared/Combo";
import { Birthday } from "@/components/shared/Birthday";
import { genders, goals, interests } from "@/lib/constants";
import { Upload } from "@/features/profile/components/Upload";
import type { SetupProps } from "../types";
import type { Profile } from "@/features/profile/types";
import { useSetup } from "../hooks/useSetup";
import { steps, titles, type Step } from "../schemas/steps";
import { Screen } from "@/components/shared/Screen";
export function Setup(props: SetupProps) {
  const { editing, step } = props;
  const { form, submit, photos, update, locate, busy, index } = useSetup(props);
  const { field, error, describe, watch } = form,
    v = watch();
  const setValue: typeof form.setValue = (k, value) =>
    form.setValue(k, value, { shouldValidate: true });
  const show = (s: Step) =>
    step === s ||
    (step === "edit" &&
      ["basics", "gender", "profession", "bio", "location"].includes(s)) ||
    (step === "prefs" && ["preferences", "range"].includes(s)) ||
    (step === "photos" && s === "upload") ||
    (step === "edit-interests" && s === "interests");
  const [heading, hint] = titles[step as Step] ?? [
    step === "edit"
      ? "Edit profile"
      : step === "prefs"
        ? "Preferences"
        : step === "photos"
          ? "Your photos"
          : "Your interests",
    "",
  ];
  return (
    <section className="narrow">
      {!editing && (
        <>
          <div className="row justify-between">
            <Link href={index ? "/onboarding/" + steps[index - 1] : "/profile"}>
              ← Back
            </Link>
            <small>
              Step {index + 1} of {steps.length}
            </small>
          </div>
          <div className="flex gap-1">
            {steps.map((s, i) => (
              <div
                className={
                  "h-1 rounded-full flex-1 " +
                  (i <= index ? "bg-primary" : "bg-secondary")
                }
                key={s}
              />
            ))}
          </div>
        </>
      )}
      <Screen title={heading} mascot="nori">
        {hint && <p>{hint}</p>}
        <SubmitForm pending={busy} className="panel" onSubmit={submit}>
          {show("basics") && (
            <>
              <label>
                First name
                <Input {...field("name")} />
                {error("name")}
              </label>
              <div className="stack">
                Birthday
                {editing ? (
                  <p>{v.dob}</p>
                ) : (
                  <Birthday
                    {...describe("dob")}
                    value={v.dob ?? ""}
                    change={(d) => setValue("dob", d)}
                  />
                )}
                {error("dob")}
              </div>
            </>
          )}
          {show("gender") && (
            <div>
              Gender
              <Combo
                {...describe("gender")}
                label="Choose gender"
                options={genders}
                value={v.gender ? [v.gender] : []}
                change={([s]) => setValue("gender", s as Profile["gender"])}
              />
              {error("gender")}
            </div>
          )}
          {show("profession") && (
            <label>
              Profession
              <Input {...field("profession")} />
              {error("profession")}
            </label>
          )}
          {show("bio") && (
            <>
              <label>
                About me
                <Textarea {...field("bio")} />
                {error("bio")}
              </label>
              <label>
                My ideal Sunday
                <Input {...field("prompt")} />
                {error("prompt")}
              </label>
            </>
          )}
          {show("interests") && (
            <>
              <Combo
                multiple
                {...describe("interests")}
                label="Choose three to ten interests"
                options={interests}
                value={v.interests ?? []}
                change={(s) => setValue("interests", s as Profile["interests"])}
              />
              {error("interests")}
              <p>{v.interests?.length ?? 0} selected · Minimum 3</p>
            </>
          )}
          {show("upload") && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {photos.map((p, i) => (
                  <div className="stack gap-1" key={p.key}>
                    <img
                      src={p.url}
                      alt={"Photo " + (i + 1)}
                      className="w-full aspect-[4/5] rounded-xl object-cover"
                    />
                    <Button
                      variant="secondary"
                      type="button"
                      disabled={!i}
                      onClick={() =>
                        update([p, ...photos.filter((x) => x !== p)])
                      }
                    >
                      {i ? "Make cover" : "Cover"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => update(photos.filter((x) => x !== p))}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
              {error("photos")}
              {photos.length < 6 && (
                <Upload
                  label="Add photo"
                  done={(photo) => update([...photos, photo])}
                />
              )}
            </>
          )}
          {show("location") && (
            <>
              <label>
                City
                <Input {...field("city")} />
                {error("city")}
              </label>
              <Button type="button" variant="outline" onClick={locate}>
                {v.lat == null ? "Use my location" : "Update location"}
              </Button>
              {error("lat") ?? error("lng")}
            </>
          )}
          {show("preferences") && (
            <>
              <div>
                Interested in
                <Combo
                  {...describe("genders")}
                  label="Choose genders"
                  multiple
                  options={genders}
                  value={v.genders ?? []}
                  change={(s) => setValue("genders", s as Profile["genders"])}
                />
                {error("genders")}
              </div>
              <div>
                Relationship goal
                <Combo
                  {...describe("goal")}
                  label="Choose relationship goal"
                  options={goals}
                  value={[v.goal || goals[0]]}
                  change={([g]) => setValue("goal", g as Profile["goal"])}
                />
                {error("goal")}
              </div>
            </>
          )}
          {show("range") && (
            <>
              <div className="grid grid-cols-3 gap-2">
                {(["minAge", "maxAge", "km"] as const).map((k, i) => (
                  <label key={k}>
                    {["Min age", "Max age", "Radius (km)"][i]}
                    <Input
                      type="number"
                      {...field(k, {
                        valueAsNumber: true,
                        deps: k === "minAge" ? ["maxAge"] : [],
                      })}
                    />
                    {error(k)}
                  </label>
                ))}
              </div>
              <label className="row">
                <Switch
                  checked={v.visible}
                  onCheckedChange={(v) => setValue("visible", v)}
                />
                Visible in discovery
              </label>
            </>
          )}
          <Button disabled={busy}>
            {busy
              ? "Saving…"
              : editing
                ? "Save changes"
                : step === "range"
                  ? "Finish profile"
                  : "Continue"}
          </Button>
        </SubmitForm>
        {step === "prefs" && <Link href="/filters">Advanced filters →</Link>}
        {editing && (
          <Link href={step === "prefs" ? "/settings" : "/profile"}>
            ← Cancel
          </Link>
        )}
      </Screen>
    </section>
  );
}
