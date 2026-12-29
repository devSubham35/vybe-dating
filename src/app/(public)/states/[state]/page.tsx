import { Feedback, states } from "@/components/shared/Feedback";
import { notFound } from "next/navigation";
export default async function Page({
  params,
}: {
  params: Promise<{ state: string }>;
}) {
  const { state } = await params;
  if (!Object.keys(states).slice(0, 7).includes(state)) notFound();
  return <Feedback state={state as keyof typeof states} />;
}
