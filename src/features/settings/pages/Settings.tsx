import Link from "next/link";
import {
  ChevronRight,
  UserRound,
  SlidersHorizontal,
  ShieldCheck,
  Bell,
  LockKeyhole,
  Crown,
  CircleHelp,
  LogOut,
} from "lucide-react";
import { Theme } from "@/components/shared/Theme";
import { Screen } from "@/components/shared/Screen";
const links = [
  ["Account", "/settings/account", UserRound],
  ["Preferences", "/settings/prefs", SlidersHorizontal],
  ["Privacy and safety", "/settings/privacy", ShieldCheck],
  ["Notifications", "/settings/alerts", Bell],
  ["Security", "/settings/security", LockKeyhole],
  ["Membership", "/subscription", Crown],
  ["Help centre", "/settings/help", CircleHelp],
  ["Log out", "/settings/logout", LogOut],
] as const;
export default function Settings() {
  return (
    <div className="narrow">
      <Screen title="Settings" mascot="mello">
        <div className="stack gap-2">
          {links.map(([label, url, Icon]) => (
            <Link className="menu-link" key={url} href={url}>
              <span className="row">
                <Icon size={19} />
                {label}
              </span>
              <ChevronRight size={18} />
            </Link>
          ))}
          <div className="menu-link">
            Appearance
            <Theme />
          </div>
        </div>
      </Screen>
    </div>
  );
}
