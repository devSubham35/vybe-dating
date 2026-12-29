"use client";
import { HelpCentre } from "../components/HelpCentre";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, ChevronRight, Mail } from "lucide-react";
import { ChangePasswordDialog } from "../components/ChangePasswordDialog";
import { Button } from "@/components/ui/button";
import { DeleteAccountDialog } from "../components/DeleteAccountDialog";

import { Screen } from "@/components/shared/Screen";
import { Results } from "@/components/shared/Results";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { useSettings, useBlock } from "../hooks/useSettings";
import { Preferences } from "../components/Preferences";
import { useViewer } from "@/providers/auth-provider";
import { demoViewer } from "@/lib/demo/mode";
const titles = {
  alerts: "Notifications",
  security: "Security",
  blocked: "Blocked people",
  help: "Help centre",
  logout: "Log out?",
};
export function Detail({ section: s }: { section: keyof typeof titles }) {
  const query = useSettings(),
    undo = useBlock(true),
    logout = useLogout();
  if (s === "alerts" || s === "security" || s === "help") {
    return (
      <section className="grid w-full gap-6">
        <header className="flex items-center gap-3">
          <Button asChild variant="outline" className="size-11 shrink-0">
            <Link href="/settings" aria-label="Back to settings">
              <ArrowLeft />
            </Link>
          </Button>
          <div className="grid gap-1">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <Link
                href="/settings"
                className="hover:text-accent-foreground hover:underline"
              >
                Settings
              </Link>
              <ChevronRight size={12} aria-hidden />
              <span aria-current="page" className="text-foreground">
                {titles[s]}
              </span>
            </nav>
            <h1 className="text-3xl sm:text-5xl">{titles[s]}</h1>
          </div>
        </header>
        {s === "help" ? (
          <HelpCentre />
        ) : s === "security" ? (
          <SecuritySettings query={query} />
        ) : (
          <Results query={query} layout="alerts">
            {(data) => <Preferences section="alerts" data={data} />}
          </Results>
        )}
      </section>
    );
  }
  return (
    <div className="stack w-full">
      {s === "blocked" ? (
        <Link href="/settings/security#privacy">← Security</Link>
      ) : (
        <Link href="/settings">← Settings</Link>
      )}
      <Screen title={titles[s]} mascot="nori">
        {s === "logout" ? (
          <>
            <p>Your profile and messages will still be here when you return.</p>
            <Button disabled={logout.isPending} onClick={() => logout.mutate()}>
              Log out
            </Button>
            <Link href="/settings">Cancel</Link>
          </>
        ) : (
          <Results query={query} layout="settings">
            {(data) => (
              <>
                {!data.blocked.length && <p>No blocked people.</p>}
                {data.blocked.map((b) => (
                  <div key={b.target} className="panel row justify-between">
                    {b.name}
                    <Button
                      disabled={undo.isPending}
                      onClick={() => undo.mutate({ target: b.target })}
                    >
                      Unblock
                    </Button>
                  </div>
                ))}
              </>
            )}
          </Results>
        )}
      </Screen>
    </div>
  );
}

function SecuritySettings({
  query,
}: {
  query: ReturnType<typeof useSettings>;
}) {
  const user = useViewer();
  const demo = user.id === demoViewer.id;
  return (
    <>
      <section className="overflow-hidden rounded-3xl border bg-card">
        <SignInBanner />
        {!demo && <ChangePasswordDialog />}
      </section>
      <section
        id="privacy"
        className="scroll-mt-6 overflow-hidden rounded-3xl border bg-card"
      >
        <Results query={query} layout="settings">
          {(data) => <Preferences section="privacy" data={data} />}
        </Results>
      </section>
      <section className="flex flex-col gap-4 rounded-3xl border border-destructive/30 bg-card p-5 sm:flex-row sm:items-center sm:px-7 sm:py-6">
        <div className="flex-1">
          <h2 className="text-lg tracking-tight">
            {demo ? "Clear demo data" : "Account deletion"}
          </h2>
          <p className="mt-1 text-sm">
            {demo
              ? "Clear sample data in this tab and exit the demo."
              : "Deleting your account permanently removes your profile, matches, messages and membership."}
          </p>
        </div>
        <DeleteAccountDialog demo={demo} />
      </section>
    </>
  );
}

function SignInBanner() {
  const user = useViewer();
  return (
    <div className="flex flex-wrap items-center gap-4 border-b bg-linear-to-r from-accent-foreground/10 to-transparent p-5 sm:gap-6 sm:px-7">
      <img
        src="/assets/mascots/nori.webp"
        alt=""
        className="size-16 sm:size-24"
      />
      <div className="min-w-0 flex-1 basis-36">
        <h2 className="text-xl tracking-tight">Sign-in email</h2>
        <p className="mt-1 text-sm [overflow-wrap:anywhere]">{user.email}</p>
      </div>
      {user.emailVerified ? (
        <span className="inline-flex items-center gap-2 rounded-full bg-accent-foreground/10 px-3 py-2 text-sm font-semibold text-accent-foreground">
          <BadgeCheck size={17} aria-hidden /> Email verified
        </span>
      ) : (
        <Button asChild className="w-full sm:w-44">
          <Link href="/settings/verify">
            <Mail />
            Verify email
          </Link>
        </Button>
      )}
    </div>
  );
}
