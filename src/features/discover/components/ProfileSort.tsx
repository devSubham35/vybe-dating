import { Check, ChevronDown, Clock3, Heart, MapPin } from "lucide-react";
import { Select } from "radix-ui";
import { Button } from "@/components/ui/button";

const options = [
  { label: "Best matches", icon: Heart },
  { label: "Nearby", icon: MapPin },
  { label: "Recently active", icon: Clock3 },
];

export function ProfileSort({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const current =
    options.find((option) => option.label === value) ?? options[0];
  return (
    <Select.Root value={current.label} onValueChange={onChange}>
      <Select.Trigger asChild aria-label="Sort profiles">
        <Button
          variant="outline"
          className="group min-w-0 justify-start data-[state=open]:border-accent-foreground"
        >
          <current.icon
            aria-hidden
            className="text-accent-foreground max-[360px]:hidden"
          />
          <Select.Value />
          <ChevronDown
            aria-hidden
            className="ml-auto text-muted-foreground transition-transform group-data-[state=open]:rotate-180"
          />
        </Button>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          align="start"
          sideOffset={6}
          collisionPadding={8}
          className="z-50 max-h-[var(--radix-select-content-available-height)] w-[var(--radix-select-trigger-width)] min-w-44 overflow-hidden rounded-2xl border bg-popover p-1.5 text-popover-foreground shadow-xl"
        >
          <Select.Viewport className="space-y-1">
            {options.map(({ label, icon: Icon }) => (
              <Select.Item
                key={label}
                value={label}
                className="flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl px-2 text-sm font-medium outline-none select-none data-highlighted:bg-accent data-[state=checked]:bg-primary/10 data-[state=checked]:text-accent-foreground"
              >
                <Icon aria-hidden className="size-4" />
                <Select.ItemText>{label}</Select.ItemText>
                <Select.ItemIndicator className="ml-auto">
                  <Check className="size-4" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
