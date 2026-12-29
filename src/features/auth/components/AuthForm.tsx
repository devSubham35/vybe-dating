"use client";
import { SubmitForm } from "@/components/shared/SubmitForm";
import { useRouter } from "next/navigation";
import { RecoveryResend } from "./RecoveryResend";
import { RecoveryDigits } from "./RecoveryDigits";
import { Controller } from "react-hook-form";
import { OTPInput } from "input-otp";
import { useGoogle } from "../hooks/useGoogle";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { authForm } from "../schemas/auth";
import Link from "next/link";
import { RecoveryContext, pendingReset } from "../hooks/recovery";
import { useContext, useEffect, useId } from "react";
import { ArrowRight, Mail, UserRound } from "lucide-react";
import s from "../pages/Auth.module.css";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "../hooks/useAuth";
import type { Mode } from "../types";
export function AuthForm({
  mode,
  accountEmail,
}: {
  mode: Mode;
  accountEmail?: string;
}) {
  const access = mode === "login" || mode === "register";
  const inbox = mode === "recovery";
  const reset = mode === "reset-password";
  const verify = mode === "verify";
  const codeId = useId();
  const router = useRouter();
  const confirmId = useId();
  const passwordId = useId();
  const action = useAuth(mode, accountEmail),
    google = useGoogle();
  const recovery = useContext(RecoveryContext);
  const {
    control,
    describe,
    field,
    error,
    handleSubmit,
    setValue,
    setFocus,
    watch,
    trigger,
    clearErrors,
  } = useValidatedForm(authForm(mode), {
    defaultValues: {
      email: accountEmail ?? "",
      name: "",
      password: "",
      otp: "",
      consent: false,
      confirmPassword: "",
    },
  });
  const showCode = verify || inbox;
  const resend = useAuth(verify ? "verify" : "forgot-password", accountEmail);
  const sent = resend.isSuccess && resend.variables.email === watch("email");
  const submitLabels = {
    login: "Log in",
    register: "Create account",
    "forgot-password": "Send reset code",
    recovery: "Verify code",
    "reset-password": "Reset password",
    verify: "Verify email",
  };
  useEffect(() => {
    if (verify && !accountEmail)
      setValue("email", sessionStorage.getItem("verify") || "");
    if (mode === "forgot-password") {
      const pending = pendingReset();
      if (pending) {
        setValue("email", pending.email);
        setFocus("email");
      }
    }
    if (!inbox && !reset) return;
    const address = pendingReset()?.email;
    if (!address) router.replace("/forgot-password");
    else if (reset && recovery.current?.email !== address)
      router.replace("/recovery");
    else setValue("email", address);
  }, [
    mode,
    accountEmail,
    verify,
    inbox,
    reset,
    recovery,
    router,
    setValue,
    setFocus,
  ]);
  return (
    <>
      {inbox && (
        <p className={s.subtitle}>
          Enter the six-digit code we sent to{" "}
          <strong>{watch("email") || "your email"}</strong>.{" "}
          <Link className={s.changeEmail} href="/forgot-password" replace>
            Change email
          </Link>
        </p>
      )}
      <SubmitForm
        pending={action.isPending || resend.isPending || google.isPending}
        onSubmit={handleSubmit((v) => action.mutate(v))}
      >
        {mode === "register" && (
          <label>
            First name
            <span className={s.control}>
              <UserRound aria-hidden="true" />
              <Input
                {...field("name")}
                autoComplete="given-name"
                placeholder="Your first name"
              />
            </span>
            {error("name")}
          </label>
        )}
        {!inbox && !reset && (
          <label>
            Email
            <span className={s.control}>
              <Mail aria-hidden="true" />
              <Input
                type="email"
                readOnly={!!accountEmail}
                autoComplete="email"
                placeholder="you@example.com"
                {...field("email")}
              />
            </span>
            {error("email")}
          </label>
        )}
        {showCode && (
          <div className={s.codeGroup}>
            <label htmlFor={codeId}>Six-digit email code</label>
            <Controller
              control={control}
              name="otp"
              render={({ field: input }) =>
                inbox ? (
                  <RecoveryDigits {...input} {...describe("otp")} id={codeId} />
                ) : (
                  <OTPInput
                    {...input}
                    {...describe("otp")}
                    id={codeId}
                    inputMode="numeric"
                    placeholder="––––––"
                    autoComplete="one-time-code"
                    maxLength={6}
                    onChange={(value) =>
                      input.onChange(value.replace(/\D/g, ""))
                    }
                    pasteTransformer={(value) => value.replace(/\D/g, "")}
                    containerClassName={s.slots}
                    render={({ slots }) => (
                      <>
                        {slots.map((slot, i) => (
                          <span
                            key={i}
                            className={s.slot}
                            data-active={slot.isActive}
                            aria-hidden="true"
                          >
                            {slot.char ??
                              (slot.hasFakeCaret ? (
                                <i />
                              ) : (
                                <span className="text-muted-foreground">–</span>
                              ))}
                          </span>
                        ))}
                      </>
                    )}
                  />
                )
              }
            />
            {error("otp")}
            {inbox && (
              <RecoveryResend
                key={resend.isSuccess ? resend.submittedAt : 0}
                sending={resend.isPending}
                disabled={action.isPending}
                onResend={() =>
                  resend.mutate(
                    {
                      email: watch("email"),
                      otp: "",
                      password: "",
                      name: "",
                    },
                    {
                      onSuccess: () => {
                        setValue("otp", "");
                        clearErrors("otp");
                      },
                    },
                  )
                }
              />
            )}
          </div>
        )}
        {(access || mode === "reset-password") && (
          <div className={s.password}>
            <div className={s.caption}>
              <label htmlFor={passwordId}>
                {access ? "Password" : "New password"}
              </label>
              {mode === "login" && (
                <Link href="/forgot-password">Forgot password?</Link>
              )}
            </div>
            <PasswordInput
              id={passwordId}
              withLock
              containerClassName={s.control}
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              placeholder={
                mode === "login"
                  ? "Enter your password"
                  : "At least 8 characters"
              }
              {...field("password")}
            />
            {error("password")}
          </div>
        )}
        {reset && (
          <div className={s.password}>
            <label htmlFor={confirmId}>Confirm password</label>
            <PasswordInput
              id={confirmId}
              withLock
              containerClassName={s.control}
              autoComplete="new-password"
              placeholder="Re-enter your new password"
              {...field("confirmPassword")}
            />
            {error("confirmPassword")}
          </div>
        )}
        {mode === "register" && (
          <label className={s.consent}>
            <input
              {...field("consent", { onChange: () => clearErrors("consent") })}
              type="checkbox"
              className="size-5 accent-primary"
            />
            <span>
              I’m 18 or older and accept the{" "}
              <Link className="underline" href="/terms" target="_blank">
                Terms
              </Link>
              .
            </span>
            {error("consent")}
          </label>
        )}
        <Button
          type="submit"
          disabled={action.isPending || resend.isPending || google.isPending}
        >
          {action.isPending ? "One moment…" : submitLabels[mode]}
          <ArrowRight className="size-[18px]" aria-hidden="true" />
        </Button>
        {access && <div className={s.divider}>or</div>}
        {access && (
          <Button
            type="button"
            variant="outline"
            className="gap-3 border-[#747775] bg-white text-[#1f1f1f] hover:bg-[#f2f2f2] hover:text-[#1f1f1f] dark:border-white dark:bg-white dark:hover:bg-[#f2f2f2]"
            disabled={google.isPending || action.isPending}
            onClick={async () => {
              if (
                mode === "register" &&
                !(await trigger("consent", { shouldFocus: true }))
              )
                return;
              google.mutate();
            }}
          >
            <img src="/assets/google.svg" alt="" width={20} height={20} />
            Continue with Google
          </Button>
        )}
        {verify && (
          <div className={s.resend}>
            <span>{!sent ? "Need a code?" : "Didn’t get a code?"}</span>
            <Button
              type="button"
              variant="ghost"
              disabled={action.isPending || resend.isPending}
              onClick={async () => {
                if (!(await trigger("email", { shouldFocus: true }))) return;
                setValue("otp", "");
                clearErrors("otp");
                resend.mutate({
                  email: watch("email"),
                  otp: "",
                  password: "",
                  name: "",
                });
              }}
            >
              {resend.isPending
                ? "Sending…"
                : !sent
                  ? "Send code"
                  : "Resend code"}
            </Button>
            {sent && (
              <span role="status">Check your inbox for a new code.</span>
            )}
          </div>
        )}
        {reset && (
          <div className={s.resend}>
            <Link href="/recovery">Code expired? Request another code</Link>
          </div>
        )}
      </SubmitForm>
    </>
  );
}
