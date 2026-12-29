import type { ComponentProps } from "react";

type Props = ComponentProps<"form"> & { pending: boolean };

export function SubmitForm({ pending, children, onSubmit, ...props }: Props) {
  return (
    <form
      {...props}
      noValidate
      aria-busy={pending}
      onSubmit={(event) => {
        if (pending) {
          event.preventDefault();
          return;
        }
        onSubmit?.(event);
      }}
    >
      <fieldset disabled={pending} className="contents">
        {children}
      </fieldset>
    </form>
  );
}
