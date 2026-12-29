import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";

export function useMascotMotion(slide: number) {
  const root = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);

  const animation = useRef<gsap.core.Timeline | null>(null);
  const isPaused = useRef(false);

  useLayoutEffect(() => {
    isPaused.current = paused;
    const timeline = animation.current;
    if (!timeline) return;
    if (paused && timeline.time() < 1) timeline.time(1);
    timeline.paused(paused);
  }, [paused]);

  useLayoutEffect(() => {
    const hero = root.current!;
    const media = gsap.matchMedia();
    media.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const timeline = gsap.timeline();
        animation.current = timeline;

        timeline
          .from(
            "[data-enter]",
            {
              opacity: 0,
              y: 24,
              duration: 0.52,
              stagger: 0.065,
              ease: "power3.out",
            },
            0,
          )
          .from(
            "[data-character]",
            {
              scale: 0.6,
              opacity: 0,
              rotation: -12,
              duration: 0.68,
              stagger: 0.11,
              ease: "back.out(1.5)",
            },
            0,
          )
          .from(
            "[data-doodle]",
            {
              scale: 0,
              transformOrigin: "center",
              duration: 0.38,
              stagger: 0.06,
              ease: "back.out(2)",
            },
            0.3,
          );
        hero
          .querySelectorAll<HTMLElement>("[data-float]")
          .forEach((item, i) => {
            timeline.to(
              item,
              {
                yPercent: i === 0 ? -3 : 8,
                rotation: i === 1 ? -7 : 5,
                duration: 2.1 + i * 0.33,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
              },
              0.55 + i * 0.09,
            );
          });
        timeline.to(
          "[data-star]",
          {
            scale: 0.54,
            opacity: 0.45,
            transformOrigin: "center",
            stagger: 0.24,
            duration: 1.3,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          },
          0.8,
        );
        if (isPaused.current) timeline.pause(1);
        const layer = hero.querySelector<HTMLElement>("[data-orbit]")!;
        const x = gsap.quickTo(layer, "x", {
          duration: 0.7,
          ease: "power3.out",
        });
        const y = gsap.quickTo(layer, "y", {
          duration: 0.7,
          ease: "power3.out",
        });
        function move(event: PointerEvent) {
          if (event.pointerType !== "mouse" || timeline.paused()) return;
          const rect = hero.getBoundingClientRect();
          x(((event.clientX - rect.left) / rect.width - 0.5) * 30);
          y(((event.clientY - rect.top) / rect.height - 0.5) * 22);
        }
        function reset() {
          if (timeline.paused()) return;
          x(0);
          y(0);
        }
        hero.addEventListener("pointermove", move);
        hero.addEventListener("pointerleave", reset);
        return () => {
          animation.current = null;
          hero.removeEventListener("pointermove", move);
          hero.removeEventListener("pointerleave", reset);
        };
      },
      hero,
    );
    return () => media.revert();
  }, [slide]);
  return { root, paused, toggle: () => setPaused((p) => !p) };
}
