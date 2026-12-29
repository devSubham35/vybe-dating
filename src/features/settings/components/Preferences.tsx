import { SubmitForm } from "@/components/shared/SubmitForm";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { alerts } from "../schemas/settings";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

import { useAlerts } from "../hooks/useSettings";
import type { Settings } from "../types";
import { toast } from "sonner";
import {
  ShieldCheck,
  Heart,
  Megaphone,
  MessageCircle,
  UsersRound,
} from "lucide-react";
const alertTypes = [
  ["matchAlerts", UsersRound, "When you and someone else like each other."],
  ["messageAlerts", MessageCircle, "When a match sends you a message."],
  ["likeAlerts", Heart, "When someone likes your profile."],
  ["news", Megaphone, "New features and updates from VYBE."],
] as const;
const toggles = {
  privacy: {
    showOnline: "Show online status",
    showDistance: "Show distance",
    receipts: "Read receipts",
    visible: "Pause discovery",
  },
  alerts: {
    alerts: "In-app notifications",
    matchAlerts: "New matches",
    messageAlerts: "Messages",
    likeAlerts: "Likes",
    news: "Product announcements",
  },
};
export function Preferences({
  section,
  data,
}: {
  section: "alerts" | "privacy";
  data: Settings;
}) {
  const save = useAlerts(),
    router = useRouter();
  const {
    watch,
    reset,
    setValue,
    handleSubmit,
    formState: { isDirty, dirtyFields },
  } = useValidatedForm(alerts, {
    defaultValues: Object.fromEntries(
      Object.keys(toggles[section])
        .filter((key) => data[key as keyof Settings] !== null)
        .map((key) => [key, data[key as keyof Settings]]),
    ),
  });
  const value = watch();
  const saveButton = (
    <Button disabled={!isDirty || save.isPending}>
      {save.isPending ? "Saving…" : "Save changes"}
    </Button>
  );
  const actions = (
    <footer className="flex flex-wrap items-center justify-end gap-3 border-t bg-muted/50 px-4 py-4 sm:px-7">
      {isDirty && (
        <span
          role="status"
          className="sr-only text-sm text-muted-foreground sm:not-sr-only sm:mr-auto"
        >
          Unsaved changes
        </span>
      )}
      <Button
        type="button"
        variant="outline"
        disabled={!isDirty || save.isPending}
        onClick={() => reset()}
      >
        Discard
      </Button>
      {saveButton}
    </footer>
  );
  return (
    <SubmitForm
      pending={save.isPending}
      className={section === "privacy" ? "grid gap-0" : "gap-5"}
      onSubmit={handleSubmit((values) => {
        const patch = Object.fromEntries(
          Object.entries(values).filter(
            ([key]) => dirtyFields[key as keyof typeof values],
          ),
        );
        if (!Object.keys(patch).length) return;
        save.mutate(patch, {
          onSuccess: () => {
            if (section === "alerts") return router.push("/settings/saved");
            reset(values);
            toast.success("Privacy settings saved");
          },
        });
      })}
    >
      {section === "alerts" ? (
        <>
          <label className="flex cursor-pointer items-center gap-3 rounded-3xl border bg-card bg-linear-to-r from-accent-foreground/10 to-transparent p-4 sm:gap-6 sm:px-7">
            <img
              src="/assets/mascots/chime.webp"
              alt=""
              className="hidden size-24 sm:block"
            />
            <span className="grid flex-1 gap-1">
              <span className="text-lg font-bold tracking-tight sm:text-xl">
                {toggles.alerts.alerts}
              </span>
              <span
                id="alerts-help"
                className="text-sm font-normal text-muted-foreground"
                aria-live="polite"
              >
                {value.alerts
                  ? "Choose which updates you receive in VYBE."
                  : "Turning off alerts pauses all notifications without clearing your choices."}
              </span>
            </span>
            <Switch
              aria-label={toggles.alerts.alerts}
              aria-describedby="alerts-help"
              checked={!!value.alerts}
              className="mx-1 scale-125"
              onCheckedChange={(v) =>
                setValue("alerts", v, { shouldDirty: true })
              }
            />
          </label>
          <section className="overflow-hidden rounded-3xl border bg-card">
            <header className="flex flex-wrap items-center justify-between gap-2 px-4 pt-5 sm:px-7 sm:pt-6">
              <h2 className="text-xl tracking-tight">Notification types</h2>
              <span
                className="text-sm font-medium text-muted-foreground"
                role="status"
              >
                {value.alerts
                  ? `${alertTypes.filter(([key]) => value[key]).length} of ${alertTypes.length} selected`
                  : "Paused"}
              </span>
            </header>
            <div className="mt-2 divide-y px-4 sm:px-7">
              {alertTypes.map(([key, Icon, description]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center group gap-3 py-4 has-disabled:cursor-not-allowed has-disabled:opacity-60 sm:gap-4 sm:py-5"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground transition-colors group-has-[[aria-checked=true]]:bg-accent-foreground/10 group-has-[[aria-checked=true]]:text-accent-foreground">
                    <Icon size={20} aria-hidden />
                  </span>
                  <span className="grid flex-1 gap-1">
                    <span className="text-base font-semibold">
                      {toggles.alerts[key]}
                    </span>
                    <span
                      id={key + "-help"}
                      className="font-normal text-muted-foreground"
                    >
                      {description}
                    </span>
                  </span>
                  <Switch
                    className="mx-1 scale-125"
                    aria-label={toggles.alerts[key]}
                    aria-describedby={key + "-help"}
                    disabled={!value.alerts || save.isPending}
                    checked={!!value[key]}
                    onCheckedChange={(v) =>
                      setValue(key, v, { shouldDirty: true })
                    }
                  />
                </label>
              ))}
            </div>
            {actions}
          </section>
        </>
      ) : (
        <div className="px-5 pt-5 pb-2 sm:px-7 sm:pt-6">
          <header className="flex flex-wrap items-center justify-between gap-3 pb-3">
            <h2 className="flex items-center gap-2 text-xl tracking-tight">
              <ShieldCheck
                size={20}
                aria-hidden
                className="text-accent-foreground"
              />
              Privacy and safety
            </h2>
            <Link
              href="/settings/blocked"
              className="text-sm font-semibold text-accent-foreground hover:underline"
            >
              Blocked people ({data.blocked.length}) →
            </Link>
          </header>
          <div className="divide-y">
            {Object.entries(toggles[section]).map(([key, label]) => {
              const checked = Boolean(
                value[key as keyof typeof value] ?? data[key as keyof Settings],
              );
              return (
                <label
                  key={key}
                  className="flex cursor-pointer items-center justify-between gap-4 py-4 text-base has-disabled:opacity-60"
                >
                  {label}
                  <Switch
                    aria-label={label}
                    disabled={
                      save.isPending ||
                      (key === "visible" && data.visible === null)
                    }
                    checked={key === "visible" ? !checked : checked}
                    onCheckedChange={(v) =>
                      setValue(
                        key as keyof typeof value,
                        key === "visible" ? !v : v,
                        { shouldDirty: true },
                      )
                    }
                  />
                </label>
              );
            })}
          </div>
        </div>
      )}
      {section === "privacy" && data.visible === null && (
        <Link
          className="px-5 pb-4 text-sm text-accent-foreground sm:px-7"
          href="/onboarding"
        >
          Finish your profile to enable discovery →
        </Link>
      )}
      {section === "privacy" && actions}
    </SubmitForm>
  );
}
