"use client";
import { useRef, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { addMonths, format, parseISO, startOfMonth, subYears } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import styles from "./Birthday.module.css";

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
  const today = new Date();
  const max = subYears(today, 18),
    min = subYears(today, 100);
  const selected = value ? parseISO(value) : undefined;
  const [month, setMonth] = useState(() => startOfMonth(selected ?? max));
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<"month" | "year" | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const year = month.getFullYear();
  const months = Array.from({ length: 12 }, (_, i) => new Date(year, i, 1));
  const years = Array.from(
    { length: max.getFullYear() - min.getFullYear() + 1 },
    (_, i) => String(max.getFullYear() - i),
  );
  const allowed = (date: Date) => date >= startOfMonth(min) && date <= max;

  function closeMenu() {
    setMenu(null);
    trigger.current?.focus();
  }
  function selectOption(option: string) {
    const date =
      menu === "year"
        ? new Date(Number(option), month.getMonth(), 1)
        : months.find((d) => format(d, "MMMM") === option)!;
    setMonth(
      date < startOfMonth(min)
        ? startOfMonth(min)
        : date > max
          ? startOfMonth(max)
          : date,
    );
    closeMenu();
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setMenu(null);
        if (next) setMonth(startOfMonth(selected ?? max));
      }}
    >
      <PopoverTrigger asChild>
        <Button
          {...validation}
          type="button"
          variant="outline"
          className={styles.trigger}
        >
          <CalendarDays aria-hidden />
          {selected ? (
            format(selected, "d MMMM yyyy")
          ) : (
            <span>Select your date of birth</span>
          )}
          <ChevronDown aria-hidden className="ml-auto" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        collisionPadding={10}
        sideOffset={8}
        aria-label="Choose birthday"
        className={styles.picker}
        onEscapeKeyDown={(event) => {
          if (menu) {
            event.preventDefault();
            closeMenu();
          }
        }}
      >
        <div className={styles.header}>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Previous month"
            disabled={!!menu || !allowed(addMonths(month, -1))}
            onClick={() => setMonth(addMonths(month, -1))}
          >
            <ChevronLeft />
          </Button>
          {(["month", "year"] as const).map((kind) => (
            <Button
              key={kind}
              type="button"
              variant="secondary"
              aria-label={"Birth " + kind}
              aria-expanded={menu === kind}
              aria-haspopup="listbox"
              onClick={(event) => {
                trigger.current = event.currentTarget;
                setMenu(menu === kind ? null : kind);
              }}
            >
              {format(month, kind === "year" ? "yyyy" : "MMMM")} <ChevronDown />
            </Button>
          ))}
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Next month"
            disabled={!!menu || !allowed(addMonths(month, 1))}
            onClick={() => setMonth(addMonths(month, 1))}
          >
            <ChevronRight />
          </Button>
        </div>
        {menu ? (
          <Command
            key={menu}
            label={"Search " + menu}
            className={styles.menu}
            defaultValue={format(month, menu === "year" ? "yyyy" : "MMMM")}
          >
            <CommandInput
              autoFocus
              inputMode={menu === "year" ? "numeric" : "text"}
              placeholder={
                menu === "year" ? "Search by year, e.g. 1998" : "Search months"
              }
            />
            <CommandList>
              <CommandEmpty>No matching {menu}</CommandEmpty>
              {(menu === "year"
                ? years
                : months.filter(allowed).map((d) => format(d, "MMMM"))
              ).map((option) => (
                <CommandItem
                  key={option}
                  value={option}
                  onSelect={selectOption}
                >
                  {option}
                </CommandItem>
              ))}
            </CommandList>
          </Command>
        ) : (
          <Calendar
            mode="single"
            className={styles.calendar}
            hideNavigation
            showOutsideDays={false}
            fixedWeeks
            month={month}
            onMonthChange={setMonth}
            startMonth={min}
            endMonth={max}
            disabled={[{ before: min }, { after: max }]}
            selected={selected}
            onSelect={(d) => {
              if (d) {
                change(format(d, "yyyy-MM-dd"));
                setOpen(false);
              }
            }}
          />
        )}
        <p className={styles.note}>You must be 18 or older.</p>
      </PopoverContent>
    </Popover>
  );
}
