"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ellipsis } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useBlock } from "@/features/settings/hooks/useSettings";
import { useUnmatch } from "../hooks/useMatches";
import { useState } from "react";
export function Safety({
  id,
  name,
  matchId,
}: {
  id: string;
  name: string;
  matchId?: string;
}) {
  const block = useBlock(),
    end = useUnmatch(),
    router = useRouter(),
    [confirm, set] = useState("");
  const success = () => router.replace("/matches");
  return (
    <Dialog onOpenChange={() => set("")}>
      <DialogTrigger asChild>
        <Button aria-label="Safety" size="icon" variant="secondary">
          <Ellipsis />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>
          {confirm || "Options for"} {name}
          {confirm ? "?" : ""}
        </DialogTitle>
        <DialogDescription>
          Blocking or unmatching ends the conversation. You cannot undo an
          unmatch.
        </DialogDescription>
        {confirm ? (
          <>
            <Button
              variant="destructive"
              disabled={end.isPending || block.isPending}
              onClick={() => {
                const operation =
                  confirm === "Unmatch" && matchId
                    ? end.mutateAsync({ matchId })
                    : block.mutateAsync({ target: id });
                if (matchId) void operation.then(success).catch(() => {});
                else void operation.catch(() => {});
              }}
            >
              Confirm {confirm.toLowerCase()}
            </Button>
            <Button variant="ghost" onClick={() => set("")}>
              Cancel
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" asChild>
              <Link href={"/report/" + id}>Report</Link>
            </Button>
            {matchId && (
              <Button variant="outline" onClick={() => set("Unmatch")}>
                Unmatch
              </Button>
            )}
            <Button variant="destructive" onClick={() => set("Block")}>
              Block
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
