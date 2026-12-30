"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useViewer } from "@/providers/auth-provider";
import s from "@/features/auth/pages/Auth.module.css";
import { AuthForm } from "@/features/auth/components/AuthForm";

export function VerifyEmail() {
  const { email, emailVerified } = useViewer();
  return (
    <div className={s.settingsVerify}>
      <section className={s.inner}>
        <h1>
          {emailVerified ? "Email verified" : "Verify your email"}
          <span>.</span>
        </h1>
        {emailVerified && (
          <p className={s.subtitle}>Your sign-in email is verified.</p>
        )}
        {!emailVerified && (
          <AuthForm key={email} mode="verify" accountEmail={email} />
        )}
        <Link href="/settings" className={s.back}>
          <ArrowLeft size={17} aria-hidden="true" />
          Back to Settings
        </Link>
      </section>
    </div>
  );
}
