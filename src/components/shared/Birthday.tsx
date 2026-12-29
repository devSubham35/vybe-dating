"use client";
import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { format, parseISO, subYears, setYear } from "date-fns";
import { Combo } from "./Combo";
export function Birthday({
  value,
  change,
  ...validation
}: {
  value: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  change: (v: string) => void;
}) {
  const max = subYears(new Date(), 18),
    min = subYears(new Date(), 100);
  const [month, setMonth] = useState(value ? parseISO(value) : max),
    [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button {...validation} type="button" variant="outline">
          {value ? format(parseISO(value), "PPP") : "Choose date · 18+"}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto">
        <Combo
          label="Birth year"
          options={Array.from({ length: 83 }, (_, i) =>
            String(max.getFullYear() - i),
          )}
          value={[String(month.getFullYear())]}
          change={([year]) => setMonth(setYear(month, +year))}
        />
        <Calendar
          mode="single"
          month={month}
          onMonthChange={setMonth}
          startMonth={min}
          endMonth={max}
          disabled={[{ before: min }, { after: max }]}
          selected={value ? parseISO(value) : undefined}
          onSelect={(d) => {
            if (d) {
              change(format(d, "yyyy-MM-dd"));
              setOpen(false);
            }
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
