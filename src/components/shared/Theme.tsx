"use client";
import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

function isLight() {
  return document.documentElement.classList.contains("light");
}

function setTheme(light: boolean) {
  const root = document.documentElement;
  root.classList.toggle("light", light);
  root.classList.toggle("dark", !light);
  try {
    localStorage.setItem("vybe-theme", light ? "light" : "dark");
  } catch {
    // Keep the theme for this page when browser storage is unavailable.
  }
}

function subscribeTheme(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  return () => observer.disconnect();
}

function ThemePreview({ day }: { day: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 140"
      preserveAspectRatio="xMidYMid slice"
      className="h-24 w-full rounded-xl sm:h-36"
    >
      <rect width="200" height="140" fill={day ? "#f6f8df" : "#121520"} />
      {day ? (
        <>
          <circle cx="135" cy="48" r="25" fill="#ffce57" />
          <path
            d="M24 44h48m-24-9h36m70 28h25"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path
            d="M142 24a24 24 0 1 0 19 35 25 25 0 0 1-19-35"
            fill="#f3ffbd"
          />
          <path
            d="M54 23q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8M96 49q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5"
            fill="white"
          />
          <path
            d="M24 56h.1M82 17h.1M172 31h.1M112 37h.1M64 63h.1"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      )}
      <path
        d="M0 95Q56 48 116 82T200 84V140H0Z"
        fill={day ? "#d4e98d" : "#3c4657"}
      />
      <path
        d="M0 113C80 128 118 58 200 74V140H0Z"
        fill={day ? "#91b960" : "#25323a"}
      />
      <path
        d="M0 91C62 82 135 133 200 111V140H0Z"
        fill={day ? "#497552" : "#142025"}
      />
    </svg>
  );
}

export function ThemePicker() {
  const light = useSyncExternalStore(subscribeTheme, isLight, () => false);
  return (
    <section
      aria-labelledby="appearance"
      className="min-w-0 rounded-3xl border bg-card p-5 sm:p-6"
    >
      <h2 id="appearance" className="text-xl tracking-tight">
        Appearance
      </h2>
      <p className="mt-1 text-sm">Choose a theme for this device.</p>
      <div
        role="radiogroup"
        aria-labelledby="appearance"
        className="mt-5 grid grid-cols-2 gap-3 sm:gap-4"
      >
        {(
          [
            ["Light", Sun],
            ["Dark", Moon],
          ] as const
        ).map(([name, Icon]) => (
          <label
            key={name}
            className="cursor-pointer rounded-2xl border p-2 transition-colors hover:border-muted-foreground has-checked:border-ring has-checked:bg-accent-foreground/5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
          >
            <ThemePreview day={name === "Light"} />
            <span className="flex items-center gap-1.5 px-1 pt-3 pb-1 text-sm font-semibold">
              <Icon size={16} aria-hidden />
              {name}
              <input
                type="radio"
                name="theme"
                value={name}
                checked={light === (name === "Light")}
                onChange={() => setTheme(name === "Light")}
                className="ml-auto size-4 cursor-pointer accent-ring dark:scheme-dark"
              />
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}

export function Theme() {
  return (
    <Button
      type="button"
      aria-label="Switch theme"
      size="icon"
      variant="secondary"
      onClick={() => setTheme(!isLight())}
    >
      <Sun className="hidden dark:block" />
      <Moon className="dark:hidden" />
    </Button>
  );
}
