import { Feedback } from "@/components/shared/Feedback";
import { requireGuest } from "@/features/auth/requireGuest";
export default async function Page() {
  await requireGuest("deleted");
  return <Feedback state="deleted" />;
}
