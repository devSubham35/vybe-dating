import { Celebration } from "@/features/matches/pages/Celebration";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <Celebration id={(await params).id} />;
}
