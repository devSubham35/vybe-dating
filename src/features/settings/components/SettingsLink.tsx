import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
export function SettingsLink({
  title,
  description,
  href,
  icon: Icon,
}: {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
}) {
  return (
    <Link
      href={href}
      aria-label={title}
      className="group flex items-center gap-3 rounded-xl px-3 py-4 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring sm:gap-4 sm:px-4 sm:py-5"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-foreground/10 text-accent-foreground">
        <Icon size={20} aria-hidden />
      </span>
      <span className="grid flex-1 gap-1">
        <span className="font-semibold">{title}</span>
        <span className="text-sm text-muted-foreground">{description}</span>
      </span>
      <ChevronRight
        size={18}
        aria-hidden
        className="shrink-0 text-muted-foreground group-hover:text-accent-foreground motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
      />
    </Link>
  );
}
