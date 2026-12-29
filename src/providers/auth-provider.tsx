"use client";
import { createContext, useContext } from "react";
import type { Viewer } from "@/features/auth/types";
export const AuthProvider = createContext<Viewer | null>(null);
export function useViewer() {
  const viewer = useContext(AuthProvider);
  if (!viewer) throw Error("Sign in required");
  return viewer;
}
