"use client";
import { useState } from "react";
import { Tooltip } from "radix-ui";
import { Info } from "lucide-react";

export function GuidedLabel({
  id,
  label,
  tip,
}: {
  id?: string;
  label: string;
  tip: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <span className="inline-flex items-center gap-1">
      {id ? <label htmlFor={id}>{label}</label> : label}
      <Tooltip.Provider delayDuration={200}>
        <Tooltip.Root open={open} onOpenChange={setOpen}>
          <Tooltip.Trigger asChild>
            <button
              type="button"
              aria-label={`Tips for ${label}`}
              className="grid size-6 shrink-0 place-items-center rounded-full text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[state=instant-open]:text-foreground"
              onClick={(event) => {
                // Keep the tip available on touch devices without hover.
                event.preventDefault();
                event.currentTarget.focus({ preventScroll: true });
                setOpen(true);
              }}
            >
              <Info size={16} aria-hidden />
            </button>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content
              sideOffset={6}
              collisionPadding={12}
              className="z-50 max-w-[min(18rem,calc(100vw-2rem))] rounded-xl border bg-popover px-4 py-3 text-sm leading-relaxed text-popover-foreground shadow-lg"
            >
              {tip}
              <Tooltip.Arrow className="fill-popover" />
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
      </Tooltip.Provider>
    </span>
  );
}
