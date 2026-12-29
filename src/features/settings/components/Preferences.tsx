import { SubmitForm } from "@/components/shared/SubmitForm";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { alerts } from "../schemas/settings";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useViewer } from "@/providers/auth-provider";
import { useAlerts } from "../hooks/useSettings";
import type { Settings } from "../types";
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
  section: "account" | "alerts" | "privacy";
  data: Settings;
}) {
  const user = useViewer(),
    save = useAlerts(),
    router = useRouter();
  const {
    field,
    watch,
    setValue,
    error,
    handleSubmit,
    formState: { isDirty, dirtyFields },
  } = useValidatedForm(alerts, {
    defaultValues:
      section === "account"
        ? { phone: data.phone, contactEmail: data.contactEmail }
        : Object.fromEntries(
            Object.keys(toggles[section])
              .filter((key) => data[key as keyof Settings] !== null)
              .map((key) => [key, data[key as keyof Settings]]),
          ),
  });
  const value = watch();
  return (
    <SubmitForm
      pending={save.isPending}
      className="panel"
      onSubmit={handleSubmit((values) => {
        const patch = Object.fromEntries(
          Object.entries(values).filter(
            ([key]) => dirtyFields[key as keyof typeof values],
          ),
        );
        if (!Object.keys(patch).length) return;
        save.mutate(patch, { onSuccess: () => router.push("/settings/saved") });
      })}
    >
      {section === "account" ? (
        <>
          <label>
            Sign-in email
            <Input
              readOnly
              value={user.email}
              placeholder="Your sign-in email"
            />
          </label>
          {!user.emailVerified && <Link href="/verify">Verify email →</Link>}
          <label>
            Contact email
            <Input
              type="email"
              placeholder="you@example.com"
              {...field("contactEmail")}
            />
            {error("contactEmail")}
          </label>
          <label>
            Phone number (optional)
            <Input
              type="tel"
              {...field("phone")}
              placeholder="+91 98765 43210"
              autoComplete="tel"
            />
            {error("phone")}
          </label>
          <p>Contact details are private. Your sign-in email stays the same.</p>
          <Link href="/forgot-password">Change password →</Link>
        </>
      ) : (
        Object.entries(toggles[section]).map(([key, label]) => {
          const checked = Boolean(
            value[key as keyof typeof value] ?? data[key as keyof Settings],
          );
          return (
            <label key={key} className="row justify-between py-2">
              {label}
              <Switch
                aria-label={label}
                disabled={
                  (key === "visible" && data.visible === null) ||
                  (section === "alerts" && key !== "alerts" && !value.alerts)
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
        })
      )}
      {section === "privacy" && data.visible === null && (
        <Link href="/onboarding">
          Finish your profile to enable discovery →
        </Link>
      )}
      <Button disabled={!isDirty || save.isPending}>
        {save.isPending ? "Saving…" : "Save changes"}
      </Button>
    </SubmitForm>
  );
}
