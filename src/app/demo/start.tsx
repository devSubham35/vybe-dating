"use client";
import { useEffect, useRef } from "react";
import { demoCookie, storageKey } from "@/lib/demo/mode";

export function StartDemo() {
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const exit = new URLSearchParams(location.search).has("exit");
    sessionStorage.removeItem(storageKey);
    document.cookie =
      demoCookie + (exit ? "=; Max-Age=0" : "=1") + "; Path=/; SameSite=Lax";
    location.replace(exit ? "/" : "/discover");
  }, []);
  return <p className="p-6">Switching workspace…</p>;
}
