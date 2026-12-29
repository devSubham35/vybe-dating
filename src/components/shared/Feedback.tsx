import Link from "next/link";
import { Button } from "@/components/ui/button";
export const states = {
  "no-matches": [
    "scout",
    "No matches yet.",
    "When you both like each other, you’ll meet here.",
    "/discover",
    "Find people",
  ],
  "no-messages": [
    "moss",
    "Your inbox is quiet.",
    "Choose a match and send the first hello.",
    "/matches",
    "See matches",
  ],
  empty: [
    "scout",
    "No results.",
    "Try a different interest or a wider distance.",
    "/explore",
    "Explore again",
  ],
  loading: [
    "tock",
    "One moment…",
    "Getting things ready for you.",
    "/discover",
    "Back to Discover",
  ],
  saved: [
    "bloom",
    "Changes saved.",
    "Your new preferences are in place.",
    "/settings",
    "Back to settings",
  ],
  error: [
    "quiz",
    "Something went wrong.",
    "Check your connection and try again.",
    "/",
    "Start again",
  ],
  "404": [
    "quiz",
    "We lost the trail.",
    "This page could have moved or been removed.",
    "/",
    "Back home",
  ],
  "password-saved": [
    "bloom",
    "Password saved.",
    "Sign in with your new password.",
    "/login",
    "Log in",
  ],
  deleted: [
    "bloom",
    "Account deleted.",
    "Your profile and conversations have been removed.",
    "/",
    "Back to home",
  ],
  ready: [
    "bloom",
    "You’re all set.",
    "Your profile is ready. Let’s find your people.",
    "/discover",
    "Start discovering",
  ],
  reported: [
    "bloom",
    "Report received.",
    "Our moderation team can now review your report.",
    "/discover",
    "Back to Discover",
  ],
} as const;
export function Feedback({
  state,
  children,
  embedded = false,
}: {
  state: keyof typeof states;
  children?: React.ReactNode;
  embedded?: boolean;
}) {
  const [mascot, title, body, url, label] = states[state];
  return (
    <section
      className={
        "stack w-full text-center items-center justify-center py-8 " +
        (embedded ? "" : "min-h-[65svh]")
      }
    >
      <img
        className={state === "loading" ? "waiting w-36" : "mascot w-36"}
        src={"/assets/mascots/" + mascot + ".webp"}
        alt=""
      />
      <h2>{title}</h2>
      <p>{body}</p>
      {children}
      {(!embedded || state !== "loading") && (
        <Button asChild>
          <Link href={url}>{label}</Link>
        </Button>
      )}
    </section>
  );
}
