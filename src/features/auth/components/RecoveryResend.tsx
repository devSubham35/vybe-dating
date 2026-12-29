import { useEffect, useState } from "react";
import { pendingReset } from "../hooks/recovery";
import { Button } from "@/components/ui/button";
import s from "../pages/Auth.module.css";

export function RecoveryResend({
  sending,
  disabled,
  onResend,
}: {
  sending: boolean;
  disabled: boolean;
  onResend: () => void;
}) {
  const [seconds, setSeconds] = useState(120);
  useEffect(() => {
    const deadline = pendingReset()?.resendAt ?? 0;
    let timer: number;
    function tick() {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining > 0) timer = window.setTimeout(tick, 1000);
    }
    tick();
    return () => window.clearTimeout(timer);
  }, []);

  const time = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  return (
    <div className={s.resend}>
      {seconds > 0 ? (
        <span role="timer">
          Resend code in <strong>{time}</strong>
        </span>
      ) : (
        <>
          <span>Didn’t get a code?</span>
          <Button
            type="button"
            variant="ghost"
            disabled={sending || disabled}
            onClick={onResend}
          >
            {sending ? "Sending…" : "Resend code"}
          </Button>
        </>
      )}
    </div>
  );
}
