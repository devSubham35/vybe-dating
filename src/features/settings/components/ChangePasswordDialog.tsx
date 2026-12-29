import { useState } from "react";
import { ChevronDown, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { client } from "@/lib/auth/client";
import { password } from "@/features/auth/schemas/auth";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { SubmitForm } from "@/components/shared/SubmitForm";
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

const schema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: password,
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    path: ["newPassword"],
    message: "Choose a different password.",
  })
  .refine((v) => v.confirmPassword === v.newPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });
const fields = [
  ["currentPassword", "Current password", "Enter your current password"],
  ["newPassword", "New password", "Enter a new password"],
  ["confirmPassword", "Confirm new password", "Repeat your new password"],
] as const;

export function ChangePasswordDialog() {
  const [open, setOpen] = useState(false);
  const {
    field,
    error,
    handleSubmit,
    reset,
    setError,
    formState: { isSubmitting, isValid, errors },
  } = useValidatedForm(schema, {
    mode: "onTouched",
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });
  const submit = handleSubmit(async ({ currentPassword, newPassword }) => {
    try {
      const result = await client.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });
      if (result.error) {
        if (result.error.code === "INVALID_PASSWORD") {
          setError(
            "currentPassword",
            { message: "Check your current password and try again." },
            { shouldFocus: true },
          );
        } else {
          setError("root", {
            message:
              result.error.message ||
              "Couldn’t change your password. Please try again.",
          });
        }
        return;
      }
      reset();
      setOpen(false);
      toast.success("Password changed");
    } catch {
      setError("root", { message: "Couldn’t connect. Please try again." });
    }
  });
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (isSubmitting) return;
        reset();
        setOpen(next);
      }}
    >
      <div className="flex flex-wrap items-center gap-4 p-5 sm:px-7">
        <KeyRound
          size={20}
          className="shrink-0 text-accent-foreground"
          aria-hidden
        />
        <div className="min-w-0 flex-1 basis-48">
          <h2 className="text-lg tracking-tight">Password</h2>
          <p className="mt-1 text-sm">
            Use your current password to choose a new one.
          </p>
        </div>
        <DialogTrigger asChild>
          <Button
            data-slot="button"
            variant="outline"
            className="w-full sm:w-44"
          >
            <KeyRound aria-hidden />
            Change password
          </Button>
        </DialogTrigger>
      </div>
      <DialogContent
        showCloseButton={!isSubmitting}
        className="max-h-[90dvh] w-[calc(100%-2rem)] gap-0 overflow-y-auto rounded-3xl bg-card p-0 shadow-2xl [&>button]:grid [&>button]:size-8 [&>button]:place-items-center [&>button]:rounded-full [&>button]:hover:bg-muted"
      >
        <DialogHeader className="gap-3 p-5 text-left sm:p-7 sm:pb-6">
          <div className="flex items-center gap-3 pr-7">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent-foreground/10 text-accent-foreground">
              <KeyRound size={22} aria-hidden />
            </span>
            <DialogTitle className="text-xl font-bold tracking-tight sm:text-2xl">
              Change password
            </DialogTitle>
          </div>
          <DialogDescription>
            Changing your password will sign you out on other devices.
          </DialogDescription>
        </DialogHeader>
        <SubmitForm
          pending={isSubmitting}
          className="grid gap-0"
          onSubmit={submit}
        >
          <div className="grid gap-5 px-5 pb-5 sm:px-7 sm:pb-7">
            {fields.map(([name, label, placeholder]) => (
              <div key={name} className="grid gap-2">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <label htmlFor={name}>{label}</label>
                  {name === "newPassword" && (
                    <span className="text-xs text-muted-foreground">
                      8–128 characters
                    </span>
                  )}
                </div>
                <PasswordInput
                  id={name}
                  className="rounded-xl"
                  {...field(name)}
                  autoComplete={
                    name === "currentPassword"
                      ? "current-password"
                      : "new-password"
                  }
                  placeholder={placeholder}
                />
                {error(name)}
                {name === "currentPassword" && (
                  <details className="group text-sm">
                    <summary className="flex w-fit cursor-pointer items-center gap-1 text-muted-foreground hover:text-foreground">
                      Sign in with Google?
                      <ChevronDown
                        size={15}
                        aria-hidden
                        className="motion-safe:transition-transform group-open:rotate-180"
                      />
                    </summary>
                    <p className="mt-2 leading-relaxed">
                      If you only use Google to sign in, change your password in
                      your Google Account.
                    </p>
                  </details>
                )}
              </div>
            ))}
            {errors.root && (
              <p
                role="alert"
                className="text-sm text-destructive dark:text-rose-400"
              >
                {errors.root.message}
              </p>
            )}
          </div>
          <DialogFooter className="gap-3 border-t bg-muted/40 px-5 py-4 sm:grid sm:grid-cols-[1fr_1.7fr] sm:px-7 sm:py-5">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                className="min-h-[46px] rounded-[14px]"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={!isValid || isSubmitting}>
              {isSubmitting ? "Updating…" : "Update password"}
            </Button>
          </DialogFooter>
        </SubmitForm>
      </DialogContent>
    </Dialog>
  );
}
