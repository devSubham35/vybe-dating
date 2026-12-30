import { pageMetadata } from "@/lib/seo";
import { requireGuest } from "@/features/auth/requireGuest";
import Landing from "@/features/marketing/pages/Landing";

export const metadata = pageMetadata("/");

export default async function Page() {
  await requireGuest("landing");
  return <Landing />;
}
