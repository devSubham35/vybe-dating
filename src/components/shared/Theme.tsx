"use client";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
export function Theme() {
  return (
    <Button
      type="button"
      aria-label="Switch theme"
      size="icon"
      variant="secondary"
      onClick={() => {
        const root = document.documentElement;
        const light = root.classList.toggle("light");
        root.classList.toggle("dark", !light);
        localStorage.setItem("vybe-theme", light ? "light" : "dark");
      }}
    >
      <Sun className="hidden dark:block" />
      <Moon className="dark:hidden" />
    </Button>
  );
}
