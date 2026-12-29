"use client";

import { ArrowRight, Bell, CircleHelp, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { LogoutDialog } from "@/features/auth/components/LogoutDialog";
import { useViewer } from "@/providers/auth-provider";
import { SettingsLink } from "../components/SettingsLink";
import { ThemePicker } from "@/components/shared/Theme";

export default function Settings() {
  const { email, emailVerified } = useViewer();
  return (
    <section className="grid w-full min-w-0 gap-5 sm:gap-6">
      <h1 className="sm:text-5xl">Settings</h1>
      <div className="flex min-w-0 flex-wrap items-center gap-4 rounded-3xl border bg-card bg-linear-to-r from-primary/10 to-transparent p-5 sm:gap-6 sm:px-7">
        <img
          src="/assets/mascots/nori.webp"
          className="size-12 sm:size-24"
          alt=""
        />
        <div className="min-w-0 flex-1 basis-32">
          <p className="text-sm">Signed in as</p>
          <p className="mt-1 text-base font-semibold text-foreground [overflow-wrap:anywhere] sm:text-xl">
            {email}
          </p>
          {!emailVerified && (
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2 py-1 text-xs font-medium text-foreground">
                <span className="size-1.5 rounded-full bg-amber-500" />
                Unverified
              </span>
              <Link
                href="/settings/verify"
                className="inline-flex min-h-8 items-center gap-1 rounded-md text-sm font-semibold text-accent-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring"
              >
                Verify email <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
          )}
        </div>
        <LogoutDialog
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border bg-card px-4 text-sm font-semibold transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-ring sm:w-auto"
        />
      </div>
      <div className="grid min-w-0 gap-5 lg:grid-cols-[1.1fr_1fr]">
        <nav
          aria-labelledby="account-settings"
          className="rounded-3xl border bg-card p-2 sm:p-3"
        >
          <h2
            id="account-settings"
            className="px-3 pt-3 pb-1 text-xl tracking-tight sm:px-4"
          >
            Account and support
          </h2>
          <div className="divide-y [&>a]:rounded-none">
            <SettingsLink
              title="Security"
              description="Manage your password, privacy and blocked people"
              href="/settings/security"
              icon={LockKeyhole}
            />
            <SettingsLink
              title="Notifications"
              description="Choose which alerts you receive"
              href="/settings/alerts"
              icon={Bell}
            />
            <SettingsLink
              title="Help centre"
              description="Find answers or contact support"
              href="/settings/help"
              icon={CircleHelp}
            />
          </div>
        </nav>
        <ThemePicker />
      </div>
    </section>
  );
}
