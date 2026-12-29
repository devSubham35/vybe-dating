"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Props = Omit<ComponentProps<typeof Input>, "type"> & {
  id: string;
  withLock?: boolean;
  containerClassName?: string;
};

export function PasswordInput({
  id,
  withLock,
  containerClassName,
  className,
  ...props
}: Props) {
  const [visible, setVisible] = useState(false);
  const label = visible ? "Hide password" : "Show password";
  return (
    <div className={cn("relative flex items-center", containerClassName)}>
      {withLock && <LockKeyhole aria-hidden="true" />}
      <Input
        {...props}
        id={id}
        type={visible ? "text" : "password"}
        className={cn("pr-12", className)}
      />
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-controls={id}
        disabled={props.disabled}
        className="absolute right-1 grid size-11 place-items-center rounded-xl text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setVisible((current) => !current)}
      >
        {visible ? <EyeOff size={19} /> : <Eye size={19} />}
      </button>
    </div>
  );
}
