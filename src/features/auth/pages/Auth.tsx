import { redirect } from "next/navigation";
import { dashboardViewer } from "@/lib/demo/viewer";
import { ArrowLeft, KeyRound, Mail, ShieldCheck } from "lucide-react";
import { Theme } from "@/components/shared/Theme";
import Link from "next/link";
import { Logo } from "@/components/shared/Screen";
import { AuthForm } from "../components/AuthForm";
import type { Mode } from "../types";
import s from "./Auth.module.css";

const codeScreens = {
  verify: {
    step: null,
    title: "Verify your email",
    mascot: "chime",
    Icon: Mail,
    description:
      "Enter the six-digit code from your inbox to confirm your email address.",
  },
  "forgot-password": {
    step: 1,
    title: "Forgot password",
    mascot: "scout",
    Icon: KeyRound,
    description:
      "Enter the email you use for VYBE. We’ll send you a six-digit code to reset your password.",
  },
  recovery: {
    step: 2,
    title: "Check your inbox",
    mascot: "chime",
    Icon: Mail,
    description: null,
  },
  "reset-password": {
    step: 3,
    title: "Reset password",
    mascot: "mello",
    Icon: ShieldCheck,
    description:
      "Choose a new password with at least 8 characters. Use one you haven’t used for VYBE before.",
  },
};

function Illustration() {
  return (
    <aside className={s.art} aria-label="VYBE">
      <div className={s.brand}>
        <Logo />
      </div>
      <div className={s.slogan}>
        Less swiping.
        <br />
        <span>More connecting.</span>
      </div>
      <div className={s.scene}>
        <img
          src="/assets/login_mascot.png"
          alt="VYBE mascot holding a lime heart"
          width={1410}
          height={1116}
          fetchPriority="high"
        />
        <svg
          aria-hidden="true"
          className={s.doodles}
          viewBox="0 0 600 475"
          fill="none"
        >
          <g
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M127 174C106 153 54 151 65 119C73 96 105 115 114 130C110 109 118 88 134 94C154 102 127 153 127 174ZM110 85L105 70M91 94L76 82" />
            <path d="M484 255l23 -12m-18 30 29 -2m-31 19 21 10" />
          </g>
          <path
            fill="currentColor"
            d="M463 65Q465 91 486 94Q465 97 463 123Q460 97 440 94Q460 91 463 65ZM129 281Q131 297 144 299Q131 301 129 318Q127 301 114 299Q127 297 129 281Z"
          />
          <path
            fill="#fff"
            d="M497 58Q499 70 509 72Q498 73 497 86Q495 73 485 72Q495 70 497 58ZM176 64Q177 76 187 78Q177 80 176 92Q175 80 165 78Q175 76 176 64Z"
          />
        </svg>
      </div>
    </aside>
  );
}

function CodeScreen({ mode }: { mode: keyof typeof codeScreens }) {
  const { step, title, mascot, Icon, description } = codeScreens[mode];
  return (
    <main className={s.recover}>
      <header>
        <Logo />
        <Theme />
      </header>
      <div className={s.recoverBody}>
        <div className={s.recoveryArt} aria-hidden="true">
          <svg
            className={s.trail}
            viewBox="0 0 520 420"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
          >
            <path
              d="M21 285C-5 213 79 201 64 252S-17 203 102 146C157 120 86 51 174 34C264 17 320 88 390 58"
              strokeWidth="2.5"
              strokeDasharray="5 10"
              opacity=".7"
            />
            {step !== 1 ? (
              <path d="M89 137l25 17m-8-48 22 30m9-40 6 26" strokeWidth="6" />
            ) : (
              <>
                <path
                  d="M379 166l23 -25m-8 46 38 -9m-34 30 25 8"
                  strokeWidth="6"
                />
                <path
                  d="M124 100q-16-30 12-41c39-14 49 30 24 47q-14 9-8 22m7 18 1 2"
                  strokeWidth="8"
                />
              </>
            )}
            <path
              d="M429 294q3 22 21 24-18 3-21 25-3-22-21-25 18-2 21-24M85 310q2 14 15 16-13 2-15 17-2-15-15-17 13-2 15-16"
              fill="currentColor"
              stroke="none"
            />
          </svg>
          <Icon className={s.key} strokeWidth={1.65} />
          <img
            src={"/assets/mascots/" + mascot + ".webp"}
            width="304"
            height="304"
            alt=""
            fetchPriority="high"
          />
        </div>
        <section className={s.inner}>
          {step && (
            <div className={s.progress}>
              <span aria-hidden="true" data-step={step} />
              Step {step} of 3
            </div>
          )}
          <h1>
            {title}
            <span>{step === 1 ? "?" : "."}</span>
          </h1>
          {description && <p className={s.subtitle}>{description}</p>}
          <AuthForm mode={mode} />
          <Link href="/login" className={s.back}>
            <ArrowLeft size={17} aria-hidden="true" />
            Back to login
          </Link>
        </section>
      </div>
    </main>
  );
}

export async function Auth({
  mode,
  selectedPlan,
}: {
  mode: Mode;
  selectedPlan?: string;
}) {
  if (
    (mode === "forgot-password" ||
      mode === "recovery" ||
      mode === "reset-password") &&
    (await dashboardViewer())
  )
    redirect("/settings/security");
  if (mode === "login" || mode === "register") {
    const login = mode === "login";
    return (
      <main className={s.layout}>
        <Illustration />
        <div className={s.toolbar}>
          <Logo />
          <Theme />
        </div>
        <section className={s.panel}>
          <div className={s.inner}>
            <h1>
              {login ? "Welcome back" : "Create account"}
              <span>.</span>
            </h1>
            <p className={s.subtitle}>
              {selectedPlan
                ? "Sign in to review " + selectedPlan + " at checkout."
                : login
                  ? "Log in to catch up with your matches."
                  : "Join VYBE and meet people who share your energy."}
            </p>
            <AuthForm mode={mode} />
            <p className={s.switcher}>
              {login ? "New to VYBE?" : "Already have an account?"}{" "}
              <Link href={login ? "/register" : "/login"}>
                {login ? "Create account" : "Log in"}
              </Link>
            </p>
            {login && process.env.NODE_ENV === "development" && (
              <p className={s.switcher}>
                <a href="/demo">Try with sample data</a>
              </p>
            )}
          </div>
        </section>
      </main>
    );
  }
  return <CodeScreen mode={mode} />;
}
