import { useRef } from "react";
import type { ControllerRenderProps } from "react-hook-form";
import s from "../pages/Auth.module.css";

type Props = Pick<ControllerRenderProps, "onBlur" | "onChange" | "ref"> & {
  value: string;
  id: string;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
};

export function RecoveryDigits({
  value,
  onChange,
  onBlur,
  ref,
  id,
  ...aria
}: Props) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = value.padEnd(6, " ").split("");
  function enter(index: number, text: string) {
    const next = text.replace(/\D/g, "").slice(0, 6);
    if (text && !next) return;
    const start = next.length === 6 ? 0 : index;
    const updated = digits.slice();
    updated.splice(start, next.length || 1, ...(next || " "));
    onChange(updated.slice(0, 6).join("").trimEnd());
    inputs.current[Math.min(5, start + next.length)]?.select();
  }

  return (
    <div className={s.slots} role="group" aria-label="Six-digit email code">
      {digits.map((digit, i) => (
        <span key={i} className={s.digit} data-filled={!!digit.trim()}>
          <input
            ref={(el) => {
              inputs.current[i] = el;
              if (i === 0) ref(el);
            }}
            {...aria}
            id={i === 0 ? id : undefined}
            aria-label={`Digit ${i + 1} of 6`}
            className={s.slot}
            inputMode="numeric"
            placeholder="–"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            value={digit.trim()}
            onBlur={onBlur}
            onFocus={(e) => e.currentTarget.select()}
            onClick={(e) => e.currentTarget.select()}
            onChange={(e) => enter(i, e.target.value)}
            onPaste={(e) => {
              e.preventDefault();
              enter(i, e.clipboardData.getData("text"));
            }}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !digit.trim() && i > 0) {
                e.preventDefault();
                enter(i - 1, "");
              } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                inputs.current[i + (e.key === "ArrowLeft" ? -1 : 1)]?.select();
              }
            }}
          />
        </span>
      ))}
    </div>
  );
}
