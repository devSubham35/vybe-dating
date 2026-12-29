"use client";
import { GuidedLabel } from "@/components/shared/GuidedLabel";
import { SubmitForm } from "@/components/shared/SubmitForm";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import {
  ArrowLeft,
  Check,
  LockKeyhole,
  MessageSquareText,
  UserRound,
  Heart,
  Mars,
  NonBinary,
  Sparkles,
  UsersRound,
  Venus,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { InterestPicker } from "./InterestPicker";
import { CityPicker } from "./CityPicker";
import { Combo } from "@/components/shared/Combo";
import { profile } from "@/features/profile/schemas/profile";
import { Birthday } from "@/components/shared/Birthday";
import { genders, goals } from "@/lib/constants";
import { PhotoGrid } from "@/features/profile/components/PhotoGrid";
import type { SetupProps } from "../types";
import { textLimits } from "@/features/profile/schemas/profile";
import { useSetup } from "../hooks/useSetup";
import { steps, titles, type Step } from "../schemas/steps";
import { Screen } from "@/components/shared/Screen";

const choiceIcons = {
  Woman: Venus,
  Man: Mars,
  "Non-binary": NonBinary,
  "Long-term": Heart,
  "Casual dating": Sparkles,
  "New friends": UsersRound,
};

const choiceTips = {
  gender:
    "Choose the gender that best describes you. Your preferences for who you’d like to meet are separate.",
  genders:
    "Select every gender you’d like to see in Discover. Tap a selected option again to remove it.",
  goal: "Pick the connection you’re most interested in right now. You can change this later in your preferences.",
};

const rangeFields = [
  {
    key: "minAge",
    label: "Min age",
    example: "18",
    tip: "Enter the youngest age you’d like to see in Discover. Choose a whole number from 18 to 100.",
  },
  {
    key: "maxAge",
    label: "Max age",
    example: "45",
    tip: "Enter the oldest age you’d like to see, up to 100. It must be at least your minimum age.",
  },
  {
    key: "km",
    label: "Radius (km)",
    example: "50",
    tip: "Choose how far from your location to look for people. Enter 1 to 20,000 km. Try 25 km for nearby matches.",
  },
] as const;

export function Setup(props: SetupProps) {
  const { editing, step, embedded } = props;
  const profilePrefs = embedded && step === "prefs";
  const {
    form,
    values: v,
    saveDisabled,
    cancel,
    submit,
    photos,
    update,
    upload,
    uploading,
    uploadNotice,
    saving,
    busy,
    index,
  } = useSetup(props);
  const { field, error, describe } = form;
  function characterCount(name: keyof typeof textLimits) {
    const count = v[name]?.length ?? 0;
    const limit = textLimits[name];
    return (
      <div className="flex items-baseline gap-2">
        {error(name)}
        <span className="ml-auto shrink-0 text-xs tabular-nums text-muted-foreground">
          {count} / {limit}
        </span>
      </div>
    );
  }
  const setValue: typeof form.setValue = (k, value) =>
    form.setValue(k, value, { shouldValidate: true });
  const show = (s: Step) =>
    step === s ||
    (step === "edit" &&
      ["basics", "gender", "profession", "bio", "location"].includes(s)) ||
    (step === "prefs" && ["preferences", "range"].includes(s)) ||
    (step === "photos" && s === "upload") ||
    (step === "edit-interests" && s === "interests");
  function choices(name: "gender" | "genders" | "goal", title: string) {
    const multiple = name === "genders";
    const options = name === "goal" ? goals : genders;
    return (
      <fieldset disabled={busy} className="min-w-0 disabled:opacity-60">
        <legend className="mb-2.5 w-full text-sm font-semibold">
          <span className="flex items-center justify-between gap-2">
            <GuidedLabel label={title} tip={choiceTips[name]} />
            {name !== "gender" && (
              <small className="text-xs font-normal">
                {multiple ? "Choose one or more" : "Choose one"}
              </small>
            )}
          </span>
        </legend>
        <div className="flex gap-1.5 sm:gap-3">
          {options.map((option) => {
            const Icon = choiceIcons[option];
            return (
              <label
                key={option}
                className={
                  "relative flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-1 text-center rounded-xl border bg-secondary px-1 text-xs transition-colors hover:border-muted-foreground has-checked:border-accent-foreground has-checked:bg-primary/10 has-checked:text-accent-foreground has-disabled:cursor-not-allowed has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-card sm:min-h-14 sm:gap-2 sm:text-sm" +
                  (profilePrefs
                    ? " max-sm:flex-col max-sm:py-3 max-[350px]:text-[11px]"
                    : name === "goal"
                      ? " flex-col py-4 max-[350px]:text-[11px]"
                      : " whitespace-nowrap max-[380px]:flex-auto max-[350px]:text-[11px]") +
                  (editProfile ? " md:max-xl:flex-col md:max-xl:py-2" : "")
                }
              >
                <input
                  {...field(name)}
                  type={multiple ? "checkbox" : "radio"}
                  value={option}
                  className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                />
                <Icon
                  aria-hidden="true"
                  className={
                    name === "goal" && !profilePrefs
                      ? "size-6"
                      : "size-4 shrink-0 sm:size-5"
                  }
                />
                {option}
              </label>
            );
          })}
        </div>
        {error(name)}
      </fieldset>
    );
  }
  const editProfile = step === "edit";
  const details = (
    <>
      {show("basics") && (
        <div
          className={
            editProfile
              ? "grid items-start gap-5 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2"
              : "contents"
          }
        >
          <div className="grid min-w-0 gap-2">
            <GuidedLabel
              id="profile-name"
              label="First name"
              tip="Use the first name or nickname you’d like people to see. Enter 2–60 characters and leave out your surname."
            />
            <Input
              id="profile-name"
              {...field("name")}
              placeholder="Your first name"
              autoComplete="given-name"
            />
            {error("name")}
          </div>
          <div className="grid gap-2 text-sm font-medium">
            <GuidedLabel
              label="Birthday"
              tip={
                editProfile
                  ? "Your birthday is locked after profile creation. Only your age appears on your profile."
                  : "Choose your birth year, month, then day. You must be 18–100. Only your age is shown, and you can’t change your birthday after finishing your profile."
              }
            />
            {editing ? (
              <div className="flex min-h-[46px] items-center justify-between gap-2 rounded-xl border bg-secondary px-3 text-muted-foreground">
                <time dateTime={v.dob}>
                  {v.dob && format(parseISO(v.dob), "d MMM yyyy")}
                </time>
                <LockKeyhole
                  className="size-4 shrink-0"
                  aria-label="Birthday is locked"
                />
              </div>
            ) : (
              <Birthday
                {...describe("dob")}
                value={v.dob ?? ""}
                change={(d) => setValue("dob", d)}
              />
            )}
            {error("dob")}
          </div>
        </div>
      )}
      {show("gender") && choices("gender", "Gender")}
      {show("profession") && (
        <div className="grid gap-2">
          <GuidedLabel
            id="profile-profession"
            label="Profession"
            tip="Describe what you do in 2–60 characters, such as “Graphic designer” or “Student”. You can leave out your employer’s name."
          />
          <Input
            id="profile-profession"
            {...field("profession")}
            placeholder="e.g. Product designer"
          />
          {error("profession")}
        </div>
      )}
      {show("location") && (
        <div className="grid gap-2">
          <GuidedLabel
            id="profile-city"
            label="City"
            tip="Search for your city or a nearby town and select it from the list. Distances use the city center, so you don’t need to share your device location."
          />
          <CityPicker
            {...describe("city")}
            value={v.city}
            onSelect={(name, lat, lng) => {
              setValue("city", name);
              setValue("lat", lat);
              setValue("lng", lng);
            }}
          />
          {error("city") ?? error("lat") ?? error("lng")}
        </div>
      )}
    </>
  );
  const answers = show("bio") && (
    <>
      <div className="grid gap-2">
        <GuidedLabel
          id="profile-bio"
          label="About me"
          tip={`In 10–${textLimits.bio} characters, share a detail someone could ask about. Try “I’m learning to bake sourdough and looking for taste testers.”`}
        />
        <Textarea
          {...field("bio")}
          maxLength={textLimits.bio}
          id="profile-bio"
          className="h-36 field-sizing-fixed resize-none overflow-y-auto focus-visible:ring-0"
          placeholder="What do you love doing in your free time?"
        />
        {characterCount("bio")}
      </div>
      <div className="grid gap-2">
        <GuidedLabel
          id="profile-sunday"
          label="My ideal Sunday"
          tip={`This one’s optional. In up to ${textLimits.prompt} characters, describe a Sunday you’d love to share, like a bike ride followed by street food.`}
        />
        <Textarea
          {...field("prompt")}
          maxLength={textLimits.prompt}
          id="profile-sunday"
          className="h-28 field-sizing-fixed resize-none overflow-y-auto focus-visible:ring-0"
          placeholder="A slow breakfast and a long walk"
        />
        {characterCount("prompt")}
      </div>
    </>
  );
  const content = (
    <SubmitForm
      pending={busy || !!uploading}
      className={
        editProfile
          ? "gap-5 md:grid-cols-2 xl:gap-6 [&_input]:rounded-xl [&_textarea]:rounded-xl [&_textarea]:leading-relaxed [&_textarea]:py-3 [&_textarea]:px-4 [&_input]:scroll-mt-44 [&_textarea]:scroll-mt-44 [&_textarea]:scroll-mb-24"
          : profilePrefs
            ? "gap-6 [&_input]:rounded-xl [&_[role=combobox]]:rounded-xl"
            : embedded
              ? "gap-5"
              : "panel"
      }
      onSubmit={submit}
    >
      {editProfile ? (
        <>
          <section className="grid min-w-0 content-start gap-5 rounded-3xl border bg-card p-5 xl:p-7">
            <h2 className="flex items-center gap-2.5 text-xl tracking-tight">
              <UserRound
                aria-hidden
                className="size-5 text-accent-foreground"
              />
              Personal details
            </h2>
            {details}
          </section>
          <section className="grid min-w-0 content-start gap-5 rounded-3xl border bg-card p-5 md:max-xl:[&_textarea]:min-h-46 xl:p-7">
            <h2 className="flex items-center gap-2.5 text-xl tracking-tight">
              <MessageSquareText
                aria-hidden
                className="size-5 text-accent-foreground"
              />
              In your own words
            </h2>
            {answers}
          </section>
        </>
      ) : (
        <>
          {details}
          {answers}
        </>
      )}
      {show("interests") && (
        <>
          <InterestPicker
            value={v.interests ?? []}
            onChange={(items) => setValue("interests", items)}
          />
          {(v.interests?.length ?? 0) >= 3 && error("interests")}
        </>
      )}
      {show("upload") && (
        <>
          <PhotoGrid
            photos={photos}
            update={update}
            upload={upload}
            uploading={uploading}
          />
          {uploadNotice && (
            <span
              role="alert"
              className="break-words text-sm text-red-700 dark:text-red-400"
            >
              {uploadNotice}
            </span>
          )}
          {error("photos")}
        </>
      )}
      {show("preferences") && (
        <div className={embedded ? "grid gap-6 xl:grid-cols-2" : "grid gap-6"}>
          {choices("genders", "Interested in")}
          {choices("goal", "Relationship goal")}
        </div>
      )}
      {show("range") && (
        <>
          <div
            className={
              step === "prefs"
                ? profilePrefs
                  ? "grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-4"
                  : "grid grid-cols-2 gap-3 lg:grid-cols-4"
                : "grid grid-cols-2 gap-3 sm:grid-cols-3"
            }
          >
            {rangeFields.map(({ key: k, label, example, tip }) => (
              <div
                key={k}
                className={`grid content-start gap-2 ${k === "km" && step !== "prefs" ? "col-span-2 sm:col-span-1" : ""}`}
              >
                <GuidedLabel
                  id={`profile-${k}`}
                  label={profilePrefs && k === "km" ? "Distance" : label}
                  tip={tip}
                />
                <div className="relative">
                  <Input
                    id={`profile-${k}`}
                    type="number"
                    inputMode="numeric"
                    aria-description={profilePrefs ? tip : undefined}
                    className={
                      profilePrefs
                        ? "pr-12 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                        : undefined
                    }
                    placeholder={example}
                    {...field(k, {
                      valueAsNumber: true,
                      deps: k === "minAge" ? ["maxAge"] : [],
                    })}
                  />
                  {profilePrefs && (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground"
                    >
                      {k === "km" ? "km" : "yrs"}
                    </span>
                  )}
                </div>
                {error(k)}
              </div>
            ))}
            {step === "prefs" && (
              <div className="grid content-start gap-2 text-sm font-medium">
                <GuidedLabel
                  label="Interest"
                  tip="Choose an interest to look for in Discover and Explore. Select Any to see people with all interests."
                />
                <Combo
                  {...describe("preferredInterest")}
                  label="Interest"
                  searchPlaceholder="Search interests"
                  options={profile.shape.preferredInterest.unwrap().options}
                  value={[v.preferredInterest ?? "Any"]}
                  change={([item]) =>
                    setValue(
                      "preferredInterest",
                      profile.shape.preferredInterest.parse(item),
                    )
                  }
                />
                {error("preferredInterest")}
              </div>
            )}
          </div>
          {!profilePrefs && (
            <div className="row">
              <Switch
                id="profile-visible"
                checked={v.visible}
                onCheckedChange={(v) => setValue("visible", v)}
              />
              <GuidedLabel
                id="profile-visible"
                label="Visible in discovery"
                tip="Keep this on so people can find your profile in Discover. Turn it off to pause discovery while keeping your existing matches and chats."
              />
            </div>
          )}
        </>
      )}
      <div
        className={
          editProfile
            ? "sticky bottom-0 z-10 col-span-full grid grid-cols-[1fr_1.6fr] items-center gap-3 border-t bg-background/95 py-3 backdrop-blur-md sm:flex sm:justify-end"
            : profilePrefs
              ? "grid grid-cols-[1fr_1.6fr] gap-3 border-t pt-5 md:flex md:items-center"
              : editing
                ? "grid grid-cols-[1fr_1.6fr] gap-3 border-t pt-4"
                : "contents"
        }
      >
        {profilePrefs && (
          <div className="col-span-full mr-auto flex items-center gap-3 pb-2 md:pb-0">
            <Switch
              id="profile-visible"
              checked={v.visible}
              onCheckedChange={(value) => setValue("visible", value)}
              aria-describedby="visibility-hint"
            />
            <div>
              <label
                htmlFor="profile-visible"
                className="cursor-pointer font-semibold"
              >
                Visible in discovery
              </label>
              <p id="visibility-hint" className="mt-1 text-xs">
                {v.visible
                  ? "People can find your profile in Discover."
                  : "Discovery paused. Your matches and chats stay available."}
              </p>
            </div>
          </div>
        )}
        {editProfile && !saveDisabled && (
          <span
            role="status"
            className="mr-auto hidden items-center gap-2 text-sm text-muted-foreground sm:flex"
          >
            <span className="size-2 rounded-full bg-ring" />
            {saving ? "Saving your profile…" : "Unsaved changes"}
          </span>
        )}
        {editing && (
          <Button
            type="button"
            variant="outline"
            onClick={cancel}
            disabled={profilePrefs && saveDisabled}
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          disabled={
            busy ||
            saveDisabled ||
            (show("interests") && (v.interests?.length ?? 0) < 3)
          }
        >
          {editing && !saving && (
            <Check aria-hidden className="hidden sm:block" />
          )}
          {saving
            ? "Saving…"
            : editing
              ? "Save changes"
              : step === "range"
                ? "Finish profile"
                : "Continue"}
        </Button>
      </div>
    </SubmitForm>
  );
  if (embedded) return content;
  if (editProfile)
    return (
      <section className="grid gap-6">
        <header className="flex items-center gap-4">
          <Link
            href="/profile"
            aria-label="Back to profile"
            title="Back to profile"
            className="grid size-11 shrink-0 place-items-center rounded-full border bg-card transition-colors hover:bg-secondary hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ArrowLeft aria-hidden className="size-5" />
          </Link>
          {photos[0] && (
            <img
              src={photos[0].url}
              alt=""
              className="hidden size-16 shrink-0 rounded-full object-cover sm:block"
            />
          )}
          <div>
            <h1 className="text-3xl sm:text-4xl">Edit profile</h1>
            <p className="mt-1 text-sm">
              Update what people see on your profile.
            </p>
          </div>
        </header>
        {content}
      </section>
    );
  const [heading, hint] = titles[step as Step] ?? [
    step === "prefs"
      ? "Preferences"
      : step === "photos"
        ? "Your photos"
        : "Your interests",
    "",
  ];
  return (
    <section className="stack w-full">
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
        {content}
      </Screen>
    </section>
  );
}
