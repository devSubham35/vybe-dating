import { dashboardViewer } from "@/lib/demo/viewer";
import { notFound } from "next/navigation";
import Admin from "@/features/admin/pages/Admin";
export default async function Page() {
  const viewer = await dashboardViewer();
  if (!viewer?.admin || !viewer.emailVerified) notFound();
  return <Admin />;
}
