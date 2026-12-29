"use client";
import { useId, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
export function Question({
  question,
  children,
  action,
}: {
  question: string;
  children: React.ReactNode;
  action?: { href: string; label: string };
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="border-b last:border-b-0">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((value) => !value)}
          className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-lg py-3.5 text-left text-base font-medium tracking-normal hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring aria-expanded:text-accent-foreground motion-safe:transition-colors"
        >
          {question}
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-muted-foreground group-hover:text-accent-foreground group-aria-expanded:bg-accent-foreground/10 group-aria-expanded:text-accent-foreground motion-safe:transition-colors">
            <ChevronDown
              aria-hidden
              className="size-4 group-aria-expanded:rotate-180 motion-safe:transition-transform motion-safe:duration-300"
            />
          </span>
        </button>
      </h3>
      <div
        id={id}
        inert={!open}
        data-open={open}
        className="grid grid-rows-[0fr] opacity-0 data-[open=true]:grid-rows-[1fr] data-[open=true]:opacity-100 motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300 motion-safe:ease-in-out"
      >
        <div className="min-h-0 overflow-hidden">
          <div className="max-w-2xl pb-5">
            <p className="text-sm leading-relaxed">{children}</p>
            {action && (
              <Link
                href={action.href}
                className="mt-2 inline-block text-sm font-medium text-accent-foreground hover:underline"
              >
                {action.label}
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
