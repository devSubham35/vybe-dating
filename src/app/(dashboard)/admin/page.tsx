import { identity } from "@/lib/auth/server";
import { notFound } from "next/navigation";
import Admin from "@/features/admin/pages/Admin";
export default async function Page() {
  const viewer = await identity();
  if (!viewer?.admin || !viewer.emailVerified) notFound();
  return <Admin />;
}
