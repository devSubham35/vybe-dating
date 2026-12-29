"use client";
import { RecoveryContext, type Recovery } from "@/features/auth/hooks/recovery";
import { useRef } from "react";
import { useRecheckSessionOnRestore } from "@/features/auth/hooks/useRecheckSessionOnRestore";
export default function Layout({ children }: { children: React.ReactNode }) {
  const ref = useRef<Recovery | null>(null);
  useRecheckSessionOnRestore();
  return <RecoveryContext value={ref}>{children}</RecoveryContext>;
}
