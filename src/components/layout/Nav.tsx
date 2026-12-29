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
  LogOut,
} from "lucide-react";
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
        <div className="flex gap-1 items-center">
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
              <Link href="/profile">My profile</Link>
              <Link href="/settings">Settings</Link>
              <Link href="/subscription">Membership</Link>
              <div className="row justify-between">
                Appearance
                <Theme />
              </div>
              <Link href="/settings/logout" className="row">
                <LogOut /> Log out
              </Link>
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
      <div className="absolute top-[19px] left-[110px] lg:static">
        {viewer.id !== demoViewer.id && <LiveStatus />}
      </div>
    </aside>
  );
}
