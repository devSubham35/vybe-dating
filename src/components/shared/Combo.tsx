"use client";
import { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown } from "lucide-react";
export function Combo({
  label,
  searchPlaceholder,
  options,
  value,
  change,
  multiple = false,
  ...validation
}: {
  label: string;
  searchPlaceholder: string;
  options: readonly string[];
  value: string[];
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  change: (next: string[]) => void;
  multiple?: boolean;
}) {
  const [open, set] = useState(false);
  return (
    <Popover open={open} onOpenChange={set}>
      <PopoverTrigger asChild>
        <Button
          {...validation}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-label={label}
          variant="outline"
          className="cursor-pointer justify-between whitespace-normal h-auto py-3 text-left w-full"
        >
          <span>{value.filter(Boolean).join(", ") || label}</span>
          <ChevronsUpDown />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0 cursor-pointer">
        <Command label={searchPlaceholder}>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>No results</CommandEmpty>
            {options.map((item) => (
              <CommandItem
                key={item}
                className="cursor-pointer"
                onSelect={() => {
                  if (!multiple) {
                    change([item]);
                    set(false);
                  } else
                    change(
                      value.includes(item)
                        ? value.filter((i) => i !== item)
                        : [...value, item],
                    );
                }}
              >
                {item}
                {value.includes(item) && (
                  <Check className="ml-auto text-primary" />
                )}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
