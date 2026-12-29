"use client";
import { RecoveryContext, type Recovery } from "@/features/auth/hooks/recovery";
import { useRef } from "react";
export default function Layout({ children }: { children: React.ReactNode }) {
  const ref = useRef<Recovery | null>(null);
  return <RecoveryContext value={ref}>{children}</RecoveryContext>;
}
