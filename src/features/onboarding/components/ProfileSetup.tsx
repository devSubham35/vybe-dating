import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Check,
  Heart,
  SlidersHorizontal,
  Sparkle,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Pending } from "@/components/shared/Pending";
import { useDraft } from "@/features/onboarding/hooks/useSetup";
import { fields, steps } from "@/features/onboarding/schemas/steps";
import styles from "./ProfileSetup.module.css";

const groups = [
  {
    icon: UserRound,
    title: "The basics",
    detail: "Name, birthday and who you want to meet",
  },
  {
    icon: Camera,
    title: "Your personality",
    detail: "Photos, a short bio and your interests",
  },
  {
    icon: SlidersHorizontal,
    title: "Your preferences",
    detail: "Work, location and discovery range",
  },
];

export function ProfileSetup({
  title,
  profile = false,
  children,
}: {
  title: string;
  profile?: boolean;
  children?: React.ReactNode;
}) {
  const { data, isPending } = useDraft();
  if (isPending) return <Pending layout="setup" />;
  const complete = steps.map(
    (step) => fields[step].safeParse(data?.data).success,
  );
  const count = complete.filter(Boolean).length;
  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <h1>{title}</h1>
        {!profile && (
          <img src="/assets/mascots/hop.webp" alt="" width="64" height="64" />
        )}
      </header>
      <div className={styles.hero}>
        <div className={styles.copy}>
          <h2>
            Let’s {count ? "finish" : "build"}
            <br />
            <span className="text-primary">your profile.</span>
          </h2>
          <p>
            {profile
              ? "Add your photos, share what you love and choose who you’d like to meet."
              : "Share a little about yourself to start discovering people who match your vibe."}
          </p>
          <div className={styles.actions}>
            <Button asChild className={styles.action}>
              <Link href="/onboarding">
                {count
                  ? "Continue setup"
                  : profile
                    ? "Create profile"
                    : "Set up my profile"}{" "}
                <ArrowRight />
              </Link>
            </Button>
            {children}
          </div>
        </div>
        <div className={styles.art} aria-hidden="true">
          {profile ? (
            <img
              className={styles.mascot}
              src="/assets/mascots/nori.webp"
              alt=""
            />
          ) : (
            <>
              <div className={styles.back} />
              <div className={styles.front} />
            </>
          )}
          <span>{profile ? <Camera /> : <Heart fill="currentColor" />}</span>
          <Sparkle className={styles.star} fill="currentColor" />
          <Sparkle className={styles.small} fill="currentColor" />
        </div>
      </div>
      <div className={styles.progress}>
        <h3>Profile setup</h3>
        <small aria-live="polite">
          {data && count + " of " + steps.length + " steps complete"}
        </small>
      </div>
      <div className={styles.track} aria-hidden="true">
        {steps.map((step, i) => (
          <span key={step} data-complete={complete[i]} />
        ))}
      </div>
      <ol className={styles.groups}>
        {groups.map(({ icon: Icon, title, detail }, i) => {
          const done = complete.slice(i * 3, i * 3 + 3).every(Boolean);
          return (
            <li key={title}>
              <span>
                {done ? (
                  <Check size={20} aria-label="Complete" />
                ) : (
                  <Icon size={20} aria-hidden />
                )}
              </span>
              <div>
                <strong>{title}</strong>
                <p>{detail}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
