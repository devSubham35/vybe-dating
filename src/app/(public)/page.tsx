import { requireGuest } from "@/features/auth/requireGuest";
import Landing from "@/features/marketing/pages/Landing";

export default async function Page() {
  await requireGuest("landing");
  return <Landing />;
}
