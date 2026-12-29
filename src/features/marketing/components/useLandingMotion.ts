import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { gsap } from "gsap";

const preference = "(prefers-reduced-motion: reduce)";

function subscribe(update: () => void) {
  const query = window.matchMedia(preference);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

export function useLandingMotion() {
  const page = useRef<HTMLElement>(null);
  const seen = useRef(new WeakSet<Element>());
  const disabled = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(preference).matches,
    () => true,
  );

  useLayoutEffect(() => {
    const root = page.current;
    if (!root || disabled || !window.IntersectionObserver) return;

    // Keep content visible until it enters the viewport, including anchor jumps.
    const timelines = new Map<Element, gsap.core.Timeline>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          seen.current.add(target);
          timelines.get(target)?.play();
        }
      },
      { rootMargin: "0px 0px 36px" },
    );

    const context = gsap.context(() => {
      root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((block) => {
        if (seen.current.has(block)) return;
        const type = block.dataset.reveal;
        const timeline = gsap.timeline({
          paused: true,
          defaults: {
            immediateRender: false,
            duration: 0.55,
            ease: "power3.out",
            clearProps: "opacity,transform",
          },
        });
        if (type === "card" || type === "art") {
          timeline.from(block, {
            y: 22,
            scale: 0.97,
            opacity: 0.35,
            delay:
              type === "card" && window.matchMedia("(min-width: 901px)").matches
                ? Number(block.dataset.order) * 0.07
                : 0,
          });
          timeline.from(
            block.querySelectorAll("img"),
            {
              y: 16,
              scale: 0.76,
              rotation: (i) => (i % 2 ? 9 : -9),
              ease: "back.out(1.6)",
              stagger: 0.09,
            },
            "<0.08",
          );
        } else {
          timeline.from(Array.from(block.children), {
            y: type === "header" ? -10 : 16,
            opacity: 0.3,
            stagger: 0.055,
          });
        }
        timelines.set(block, timeline);
        observer.observe(block);
      });
    }, root);
    return () => {
      observer.disconnect();
      context.revert();
    };
  }, [disabled]);

  return { page, disabled };
}
