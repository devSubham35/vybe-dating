import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

export function useMascotMotion() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const hero = root.current!;
    const media = gsap.matchMedia();
    media.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const timeline = gsap.timeline();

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
          if (event.pointerType !== "mouse") return;
          const rect = hero.getBoundingClientRect();
          x(((event.clientX - rect.left) / rect.width - 0.5) * 30);
          y(((event.clientY - rect.top) / rect.height - 0.5) * 22);
        }
        function reset() {
          x(0);
          y(0);
        }
        hero.addEventListener("pointermove", move);
        hero.addEventListener("pointerleave", reset);
        return () => {
          hero.removeEventListener("pointermove", move);
          hero.removeEventListener("pointerleave", reset);
        };
      },
      hero,
    );
    return () => media.revert();
  }, []);
  return root;
}
