"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useLogout } from "../hooks/useLogout";

export function LogoutDialog({
  className,
  iconOnly = false,
}: {
  className: string;
  iconOnly?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const logout = useLogout();
  const busy = logout.isPending || logout.isSuccess;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return;
        if (!next) logout.reset();
        setOpen(next);
      }}
    >
      <DialogTrigger
        className={className}
        title={iconOnly ? "Log out" : undefined}
      >
        <LogOut size={18} aria-hidden />
        <span className={iconOnly ? "sr-only" : undefined}>Log out</span>
      </DialogTrigger>
      <DialogContent
        showCloseButton={!busy}
        className="max-h-[90dvh] w-[calc(100%-2rem)] gap-0 overflow-y-auto rounded-3xl bg-card p-0 shadow-2xl sm:max-w-md [&>button]:grid [&>button]:size-8 [&>button]:place-items-center [&>button]:rounded-full [&>button]:hover:bg-muted"
      >
        <DialogHeader className="gap-3 p-5 text-left sm:p-7">
          <div className="flex items-center gap-3 pr-7">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-foreground/10 text-accent-foreground">
              <LogOut size={22} aria-hidden />
            </span>
            <DialogTitle className="text-xl font-bold tracking-tight sm:text-2xl">
              Log out of VYBE?
            </DialogTitle>
          </div>
          <DialogDescription className="leading-relaxed">
            You’ll need to sign in again on this device to see your matches and
            messages.
          </DialogDescription>
          {logout.isError && (
            <p
              role="alert"
              className="text-sm text-destructive dark:text-rose-400"
            >
              Couldn’t log out. Please try again.
            </p>
          )}
        </DialogHeader>
        <DialogFooter className="grid grid-cols-2 gap-3 border-t bg-muted/40 px-5 py-4 sm:px-7 sm:py-5">
          <DialogClose asChild>
            <Button
              variant="outline"
              className="min-h-[46px] rounded-[14px]"
              disabled={busy}
            >
              Cancel
            </Button>
          </DialogClose>
          <Button disabled={busy} onClick={() => logout.mutate()}>
            {busy ? "Logging out…" : "Log out"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
