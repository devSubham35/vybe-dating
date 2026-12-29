import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type TouchEvent,
} from "react";
import { useInView } from "framer-motion";
import { gsap } from "gsap";
import { useMascotMotion } from "./useMascotMotion";

const preference = "(prefers-reduced-motion: reduce)";

function subscribe(update: () => void) {
  const query = window.matchMedia(preference);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

export function useHeroCarousel(count: number, menuOpen: boolean) {
  const reducedMotion = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(preference).matches,
    () => true,
  );
  const disabled = reducedMotion || menuOpen;
  const root = useMascotMotion();
  const inView = useInView(root, { amount: 0.25 });
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const touch = useRef<{ clientX: number; clientY: number } | null>(null);
  const previous = useRef<number | null>(null);
  const auto = inView && !disabled && !focused && !touching;

  useEffect(() => {
    if (!auto) return;
    let timer: number;
    function schedule() {
      window.clearTimeout(timer);
      if (!document.hidden) {
        timer = window.setTimeout(() => setActive((active + 1) % count), 5000);
      }
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [active, auto, count]);

  useLayoutEffect(() => {
    const from = previous.current;
    if (disabled) return;
    previous.current = active;
    if (from === active) return;
    const direction = from === null || (from + 1) % count === active ? 1 : -1;
    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { clearProps: "transform,opacity", ease: "power3.out" },
      });
      if (from !== null) {
        const outgoing = `[data-slide="${from}"]`;
        timeline
          .fromTo(
            `div${outgoing}`,
            { opacity: 1, y: 0 },
            {
              opacity: 0,
              y: -18,
              duration: 0.22,
              ease: "power2.in",
            },
            0,
          )
          .fromTo(
            `img${outgoing}`,
            { opacity: 1, scale: 1, xPercent: 0 },
            {
              opacity: 0,
              scale: 0.83,
              xPercent: -24 * direction,
              rotation: -8 * direction,
              duration: 0.32,
              ease: "power2.in",
            },
            0,
          );
      }

      const incoming = `[data-slide="${active}"]`;
      const start = from === null ? 0 : 0.2;
      timeline
        .from(
          `${incoming} h1 span`,
          {
            yPercent: 42,
            opacity: 0,
            duration: 0.55,
            stagger: 0.085,
          },
          start,
        )
        .from(
          `${incoming} p`,
          {
            y: 14,
            opacity: 0,
            duration: 0.45,
          },
          start + 0.14,
        )
        .fromTo(
          `${incoming} h1 svg`,
          { clipPath: "inset(0 100% 0 0)" },
          {
            clipPath: "inset(0 0% 0 0)",
            duration: 0.42,
            ease: "power2.inOut",
            clearProps: "clipPath",
          },
          start + 0.34,
        )
        .from(
          `img${incoming}`,
          {
            xPercent: (i) => direction * (i === 0 ? 30 : 54),
            yPercent: (i) => (i === 1 ? -24 : 18),
            rotation: (i) => direction * (i === 1 ? -16 : 12),
            scale: 0.78,
            opacity: 0,
            duration: 0.68,
            stagger: 0.08,
            ease: "back.out(1.18)",
          },
          start,
        );
    }, root);
    return () => context.revert();
  }, [active, count, disabled, root]);

  function endSwipe(event: TouchEvent<HTMLElement>) {
    setTouching(false);
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (
      Math.abs(dx) > Math.max(48, Math.abs(end.clientY - start.clientY) * 1.5)
    ) {
      setActive((active + (dx < 0 ? 1 : -1) + count) % count);
    }
  }

  return {
    root,
    active,
    setActive,
    auto,
    interactions: {
      onFocus: (event: React.FocusEvent<HTMLElement>) =>
        setFocused(event.target.matches(":focus-visible")),
      onBlur: () => setFocused(false),
      onTouchStart: (event: TouchEvent<HTMLElement>) => {
        setTouching(true);
        touch.current = event.touches.length === 1 ? event.touches[0] : null;
      },
      onTouchEnd: endSwipe,
      onTouchCancel: () => {
        touch.current = null;
        setTouching(false);
      },
    },
  };
}
