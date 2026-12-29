import { useState } from "react";
import { ChevronDown, Trash2 } from "lucide-react";
import { useViewer } from "@/providers/auth-provider";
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
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { SubmitForm } from "@/components/shared/SubmitForm";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { useDelete } from "../hooks/useSettings";
import { deleteForm } from "../schemas/settings";

export function DeleteAccountDialog({ demo }: { demo: boolean }) {
  const [open, setOpen] = useState(false);
  const { email } = useViewer();
  const erase = useDelete();
  const {
    field,
    error,
    handleSubmit,
    reset,
    formState: { isValid },
  } = useValidatedForm(deleteForm, {
    mode: "onTouched",
  });
  const busy = erase.isPending || erase.isSuccess;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return;
        if (!next) {
          reset();
          erase.reset();
        }
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button
          data-slot="button"
          variant="outline"
          className="w-full border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive sm:w-44 dark:text-rose-400 dark:hover:text-rose-300"
        >
          <Trash2 aria-hidden />
          {demo ? "Review and clear" : "Delete account"}
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={!busy}
        className="max-h-[90dvh] gap-0 overflow-y-auto rounded-3xl bg-card p-0 shadow-2xl [&>button]:grid [&>button]:size-8 [&>button]:place-items-center [&>button]:rounded-full [&>button]:hover:bg-muted"
      >
        <DialogHeader className="gap-5 p-5 text-left sm:p-7">
          <div className="flex items-center gap-3 pr-8">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-destructive/10 text-destructive dark:text-rose-400">
              <Trash2 size={22} aria-hidden />
            </span>
            <div className="min-w-0">
              <DialogTitle className="text-xl font-bold tracking-tight sm:text-2xl">
                {demo ? "Clear demo data?" : "Delete your account?"}
              </DialogTitle>
              {!demo && (
                <p className="mt-1 text-sm [overflow-wrap:anywhere]">{email}</p>
              )}
            </div>
          </div>
          <DialogDescription className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm leading-relaxed text-foreground">
            {demo ? (
              "This clears the sample data in this tab and exits the demo."
            ) : (
              <>
                <strong className="block text-destructive dark:text-rose-400">
                  This can’t be undone.
                </strong>{" "}
                You’ll lose your profile, photos, matches, messages and
                membership.
              </>
            )}
          </DialogDescription>
        </DialogHeader>
        <SubmitForm
          className="grid gap-0"
          pending={busy}
          onSubmit={handleSubmit(({ password }) => {
            if (!demo)
              erase.mutate(
                { password },
                { onSuccess: () => location.replace("/deleted") },
              );
          })}
        >
          {!demo && (
            <div className="grid gap-5 px-5 pb-5 sm:px-7 sm:pb-7">
              <input
                hidden
                readOnly
                name="username"
                autoComplete="username"
                value={email}
              />
              <div className="grid gap-2">
                <label htmlFor="delete-password">Current password</label>
                <PasswordInput
                  id="delete-password"
                  className="rounded-xl"
                  placeholder="Enter your current password"
                  {...field("password")}
                  autoComplete="current-password"
                />
                {error("password")}
                <details className="group text-sm">
                  <summary className="flex w-fit cursor-pointer items-center gap-1 text-muted-foreground hover:text-foreground">
                    Need help with your password?{" "}
                    <ChevronDown
                      size={15}
                      aria-hidden
                      className="motion-safe:transition-transform group-open:rotate-180"
                    />
                  </summary>
                  <p className="mt-2 leading-relaxed">
                    If you forgot your password or signed up with Google, log
                    out and choose “Forgot password?” on the login screen to set
                    one.
                  </p>
                </details>
              </div>
              <label className="grid gap-2">
                <span>
                  Type{" "}
                  <code className="select-all rounded-md border bg-muted px-1.5 py-0.5 font-semibold tracking-wide">
                    DELETE
                  </code>{" "}
                  to confirm
                </span>
                <Input
                  {...field("confirmation")}
                  className="rounded-xl"
                  placeholder="DELETE"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                />
                {error("confirmation")}
              </label>
              {erase.isError && (
                <p
                  role="alert"
                  className="text-sm text-destructive dark:text-rose-400"
                >
                  {erase.error.message}
                </p>
              )}
            </div>
          )}
          <DialogFooter className="gap-3 border-t bg-muted/40 px-5 py-4 sm:grid sm:grid-cols-[1fr_1.7fr] sm:px-7 sm:py-5">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                className="min-h-[46px] rounded-[14px]"
                disabled={busy}
              >
                Cancel
              </Button>
            </DialogClose>
            {demo ? (
              <Button variant="destructive" asChild>
                <a href="/demo?exit">Clear sample data</a>
              </Button>
            ) : (
              <Button
                type="submit"
                variant="destructive"
                disabled={!isValid || busy}
              >
                {busy ? "Deleting…" : "Permanently delete account"}
              </Button>
            )}
          </DialogFooter>
        </SubmitForm>
      </DialogContent>
    </Dialog>
  );
}
