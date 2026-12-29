"use client";
import { SubmitForm } from "@/components/shared/SubmitForm";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { deleteForm } from "../schemas/settings";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Input } from "@/components/ui/input";
import { Screen } from "@/components/shared/Screen";
import { Results } from "@/components/shared/Results";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { useSettings, useDelete, useBlock } from "../hooks/useSettings";
import { Preferences } from "../components/Preferences";
import { useViewer } from "@/providers/auth-provider";
import { demoViewer } from "@/lib/demo/mode";
const titles = {
  account: "Account",
  privacy: "Privacy and safety",
  alerts: "Notifications",
  security: "Security",
  blocked: "Blocked people",
  help: "Help centre",
  logout: "Log out?",
  delete: "Delete account?",
};
export function Detail({ section: s }: { section: keyof typeof titles }) {
  const demo = useViewer().id === demoViewer.id;
  const { field, error, handleSubmit } = useValidatedForm(deleteForm);
  const query = useSettings(),
    undo = useBlock(true),
    erase = useDelete(),
    logout = useLogout();
  return (
    <div className="narrow">
      <Link href="/settings">← Settings</Link>
      <Screen title={titles[s]} mascot={s === "alerts" ? "chime" : "nori"}>
        {demo && s === "delete" ? (
          <div className="panel stack">
            <p>This clears the sample data in this tab and exits the demo.</p>
            <Button asChild>
              <a href="/demo?exit">Clear sample data</a>
            </Button>
          </div>
        ) : s === "security" ? (
          <>
            {!demo && (
              <Link className="menu-link" href="/forgot-password">
                Change password →
              </Link>
            )}
            <Link className="menu-link" href="/settings/privacy">
              Privacy and safety →
            </Link>
            <Link className="menu-link text-red-400" href="/settings/delete">
              Delete account →
            </Link>
          </>
        ) : s === "logout" ? (
          <>
            <p>Your profile and messages will still be here when you return.</p>
            <Button disabled={logout.isPending} onClick={() => logout.mutate()}>
              Log out
            </Button>
            <Link href="/settings">Cancel</Link>
          </>
        ) : s === "delete" ? (
          <SubmitForm
            pending={erase.isPending}
            className="panel"
            onSubmit={handleSubmit(({ password }) =>
              erase.mutate(
                { password },
                { onSuccess: () => location.replace("/deleted") },
              ),
            )}
          >
            <p>
              This permanently removes your account, images, conversations and
              membership. You can’t undo this.
            </p>
            <label>
              Type DELETE to confirm
              <Input
                {...field("confirmation")}
                placeholder="Type DELETE"
                autoComplete="off"
              />
              {error("confirmation")}
            </label>
            <div className="grid gap-2">
              <label htmlFor="delete-password">Your current password</label>
              <PasswordInput
                id="delete-password"
                placeholder="Enter your current password"
                {...field("password")}
                autoComplete="current-password"
              />
              {error("password")}
            </div>
            <Link href="/forgot-password">
              Signed up with Google? Set a password first →
            </Link>
            <Button variant="destructive" disabled={erase.isPending}>
              {erase.isPending ? "Deleting…" : "Permanently delete"}
            </Button>
            <Link href="/settings/security">Cancel</Link>
          </SubmitForm>
        ) : s === "help" ? (
          <>
            {[
              [
                "How do I match?",
                "Like someone in Discover. If they like you too, open Matches to chat.",
              ],
              [
                "How do I report someone?",
                "Open the three dots on a profile or the options in chat. Choose Report, add details and submit. Blocking ends the match.",
              ],
              [
                "Can I take a break?",
                "Turn on Pause discovery in Privacy and safety. Your existing conversations stay open.",
              ],
              [
                "Where are my purchases?",
                "Open Membership, then Billing history. Your plan updates after a verified payment.",
              ],
            ].map(([q, a]) => (
              <details className="panel" key={q}>
                <summary className="font-semibold cursor-pointer">{q}</summary>
                <p className="pt-3">{a}</p>
              </details>
            ))}
            <Link className="menu-link" href="/contact">
              Contact support →
            </Link>
            <Link href="/policy">Privacy policy</Link>
            <Link href="/terms">Terms and conditions</Link>
          </>
        ) : (
          <Results
            query={query}
            layout={s === "account" ? "fields" : "settings"}
          >
            {(data) =>
              s === "blocked" ? (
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
              ) : (
                <Preferences section={s} data={data} />
              )
            }
          </Results>
        )}
        {s === "privacy" && (
          <Link className="menu-link" href="/settings/blocked">
            Blocked people →
          </Link>
        )}
      </Screen>
    </div>
  );
}
