"use client";

import { useId, useRef, useState } from "react";
import { ReportForm } from "./ReportForm";
import { useRouter } from "next/navigation";
import { Ban, ChevronRight, Ellipsis, Flag, HeartCrack, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Person } from "@/features/profile/types";
import { useBlock, useReport } from "@/features/settings/hooks/useSettings";
import { useUnmatch } from "../hooks/useMatches";

const options = {
  Report: {
    icon: Flag,
    color: "bg-accent-foreground/10 text-accent-foreground",
    description: "Tell us what happened.",
  },
  Unmatch: {
    icon: HeartCrack,
    color: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
    description: "End this match and chat.",
  },
  Block: {
    icon: Ban,
    color: "bg-rose-500/10 text-destructive dark:text-rose-400",
    description: "Prevent future contact.",
  },
};

type Action = keyof typeof options;

function Option({ action, onClick }: { action: Action; onClick: () => void }) {
  const descriptionId = useId();
  const { icon: Icon, color, description } = options[action];
  const row = {
    "aria-label": action,
    "aria-describedby": descriptionId,
    className:
      "flex w-full items-center gap-3 rounded-2xl px-3 py-3.5 text-left transition-colors hover:bg-foreground/5 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-ring sm:gap-4 sm:px-4 [@media(max-height:370px)]:py-2",
  };
  const content = (
    <>
      <span
        className={
          "grid size-10 shrink-0 place-items-center rounded-2xl " + color
        }
      >
        <Icon size={20} aria-hidden />
      </span>
      <span className="min-w-0">
        <span
          className={
            action === "Block"
              ? "font-semibold text-destructive dark:text-rose-400"
              : "font-semibold"
          }
        >
          {action}
        </span>
        <span
          id={descriptionId}
          className="mt-0.5 block text-sm text-muted-foreground"
        >
          {description}
        </span>
      </span>
      <ChevronRight
        size={17}
        className="ml-auto shrink-0 text-muted-foreground"
        aria-hidden
      />
    </>
  );
  return (
    <button {...row} type="button" onClick={onClick}>
      {content}
    </button>
  );
}

export function Safety({
  person: { id, name, images },
  matchId,
}: {
  person: Pick<Person, "id" | "name" | "images">;
  matchId?: string;
}) {
  const router = useRouter();
  const block = useBlock();
  const report = useReport();
  const unmatch = useUnmatch();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState<Action | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const busy = report.isPending || unmatch.isPending || block.isPending;

  function showOptions() {
    report.reset();
    unmatch.reset();
    block.reset();
    setConfirm(null);
    title.current?.focus();
  }

  async function submit() {
    if (busy) return;
    try {
      if (confirm === "Block") await block.mutateAsync({ target: id });
      else if (confirm === "Unmatch" && matchId)
        await unmatch.mutateAsync({ matchId });
      else return;
      setOpen(false);
      if (matchId) router.replace("/matches");
    } catch {
      // Keep the confirmation open for a retry.
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return;
        if (next) showOptions();
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button aria-label="Safety" size="icon" variant="secondary">
          <Ellipsis />
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto overscroll-contain rounded-3xl bg-card p-0 shadow-2xl sm:max-w-md"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          title.current?.focus();
        }}
      >
        <div className="flex items-center gap-3 p-5 sm:px-6 [@media(max-height:370px)]:py-2">
          {images[0] && (
            <img
              alt=""
              src={images[0]}
              className="size-11 shrink-0 rounded-full object-cover ring-1 ring-border sm:size-12"
            />
          )}
          <DialogTitle
            ref={title}
            tabIndex={-1}
            className="text-lg leading-tight font-bold tracking-tight outline-none sm:text-xl"
          >
            {confirm === "Report" && report.isSuccess ? (
              "Report received"
            ) : (
              <>
                {confirm === "Unmatch"
                  ? "Unmatch with"
                  : confirm || "Options for"}{" "}
                {name}
                {confirm && confirm !== "Report" && "?"}
              </>
            )}
          </DialogTitle>
          <DialogClose
            aria-label="Close"
            disabled={busy}
            className="ml-auto grid size-9 shrink-0 place-items-center rounded-full bg-foreground/5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
          >
            <X size={18} />
          </DialogClose>
        </div>
        {confirm === "Report" ? (
          report.isSuccess ? (
            <div className="px-5 pb-5 sm:px-6 sm:pb-6">
              <DialogDescription role="status">
                Thanks for letting us know. Our moderation team will review your
                report.
              </DialogDescription>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <Button variant="outline" onClick={() => setConfirm("Block")}>
                  Block profile
                </Button>
                <Button autoFocus onClick={() => setOpen(false)}>
                  Done
                </Button>
              </div>
            </div>
          ) : (
            <ReportForm
              target={id}
              pending={report.isPending}
              failed={report.isError}
              onSubmit={(data) => report.mutate(data)}
              onCancel={showOptions}
            />
          )
        ) : confirm ? (
          <div className="px-5 pb-5 sm:px-6 sm:pb-6">
            <DialogDescription aria-live="polite" className="leading-relaxed">
              {confirm === "Unmatch"
                ? "This ends your match and conversation. You can’t undo this."
                : matchId
                  ? "Blocking ends your match and stops future contact. Unblocking them in Settings won’t restore this conversation."
                  : "This person won’t be able to contact you. You can unblock them in Settings."}
            </DialogDescription>
            {(unmatch.isError || block.isError) && (
              <p
                role="alert"
                className="mt-3 text-sm text-destructive dark:text-rose-400"
              >
                Couldn’t {confirm.toLowerCase()} right now. Please try again.
              </p>
            )}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button
                autoFocus
                variant="outline"
                disabled={busy}
                onClick={showOptions}
              >
                <X aria-hidden />
                Cancel
              </Button>
              <Button
                variant="destructive"
                className="px-2"
                disabled={busy}
                onClick={submit}
                aria-label={"Confirm " + confirm.toLowerCase()}
              >
                {confirm === "Block" ? (
                  <Ban aria-hidden />
                ) : (
                  <HeartCrack aria-hidden />
                )}
                {busy
                  ? confirm === "Block"
                    ? "Blocking…"
                    : "Unmatching…"
                  : confirm}
              </Button>
            </div>
          </div>
        ) : (
          <div className="border-t p-2 sm:p-2.5">
            <DialogDescription className="sr-only">
              Choose a safety action for {name}.
            </DialogDescription>
            <Option action="Report" onClick={() => setConfirm("Report")} />
            {matchId && (
              <Option action="Unmatch" onClick={() => setConfirm("Unmatch")} />
            )}
            <Option action="Block" onClick={() => setConfirm("Block")} />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
