import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "relative overflow-hidden rounded-full bg-foreground/[0.08]",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
