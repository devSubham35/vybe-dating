import Chat from "@/features/messages/pages/Chat";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <Chat matchId={(await params).id} />;
}
