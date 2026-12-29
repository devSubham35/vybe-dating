"use client";
import { Feedback } from "@/components/shared/Feedback";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Feedback state="error">
      <Button onClick={reset}>Try again</Button>
    </Feedback>
  );
}
