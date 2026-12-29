"use client";
import { LiveStatus } from "@/features/messages/components/Live";
import { demoViewer } from "@/lib/demo/mode";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Heart,
  Users,
  MessagesSquare,
  User,
  Settings,
  Bell,
  Crown,
  Shield,
  Flame,
} from "lucide-react";
import { LogoutDialog } from "@/features/auth/components/LogoutDialog";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { Theme } from "../shared/Theme";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";
import { useViewer } from "@/providers/auth-provider";
import { Logo } from "../shared/Screen";
import { Button } from "../ui/button";
const icons = {
  discover: Flame,
  explore: Compass,
  likes: Heart,
  matches: Users,
  messages: MessagesSquare,
  profile: User,
  notifications: Bell,
  subscription: Crown,
  settings: Settings,
  admin: Shield,
};
function AccountSummary() {
  const { email } = useViewer();
  const { data } = useProfile();
  const name = data?.name || email.split("@")[0];
  return (
    <Link
      href="/profile"
      className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-lg"
    >
      <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-accent-foreground/10 font-semibold text-accent-foreground">
        {data?.urls[0] ? (
          <img src={data.urls[0]} alt="" className="size-full object-cover" />
        ) : (
          name.charAt(0).toUpperCase()
        )}
      </span>
      <span className="min-w-0">
        <span
          className="block truncate text-sm font-semibold group-hover:underline"
          title={name}
        >
          {name}
        </span>
        <span
          className="block truncate text-xs text-muted-foreground"
          title={email}
        >
          {email}
        </span>
      </span>
    </Link>
  );
}

export function Nav() {
  const path = usePathname(),
    notices = useNotifications(0),
    viewer = useViewer();
  return (
    <aside className="bg-background sticky top-0 z-20 border-b lg:border-r lg:h-svh p-3 lg:p-4 stack">
      <div className="row justify-between">
        <Logo />
        <span className="lg:hidden">
          <span className="sr-only">VYBE</span>
        </span>
        <div className="flex gap-1 items-center lg:hidden">
          <Link
            aria-label="Notifications"
            href="/notifications"
            className="relative p-2"
          >
            <Bell size={18} />
            {notices.data?.some((n) => !n.seen) && (
              <span className="absolute top-1 right-1 bg-primary size-2 rounded-full" />
            )}
          </Link>
          <Popover>
            <PopoverTrigger asChild>
              <Button size="icon" variant="secondary" aria-label="Account menu">
                <User />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="stack">
              <div className="border-b pb-3 lg:hidden">
                <AccountSummary />
              </div>
              <Link href="/profile">My profile</Link>
              <Link href="/settings">Settings</Link>
              <Link href="/subscription">Subscription</Link>
              <div className="row justify-between">
                Appearance
                <Theme />
              </div>
              <LogoutDialog className="row" />
            </PopoverContent>
          </Popover>
        </div>
      </div>
      <nav className="flex overflow-auto lg:flex-col gap-1">
        {Object.entries(icons).map(([name, Icon]) =>
          name === "admin" && !viewer.admin ? null : (
            <Link
              key={name}
              href={"/" + name}
              aria-current={path.split("/")[1] === name ? "page" : undefined}
              className="flex flex-col lg:flex-row items-center gap-2 capitalize rounded-xl p-2 lg:p-3 text-xs lg:text-base text-muted-foreground hover:bg-card aria-[current]:text-primary aria-[current]:bg-muted"
            >
              <Icon size={19} />
              {name}
            </Link>
          ),
        )}
      </nav>
      <div className="mt-auto hidden shrink-0 items-center gap-2 border-t pt-4 lg:flex">
        <AccountSummary />
        <LogoutDialog
          iconOnly
          className="grid size-9 shrink-0 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        />
      </div>
      <div className="sr-only">
        {viewer.id !== demoViewer.id && <LiveStatus />}
      </div>
    </aside>
  );
}
