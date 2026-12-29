"use client";

import { useEffect, useState } from "react";
import { LoadingLayout, type Layout } from "./LoadingLayout";

export function Pending({ layout = "page" }: { layout?: Layout }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 350);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;
  return (
    <div role="status" className="min-w-0 w-full" data-loading={layout}>
      <span className="sr-only">Loading…</span>
      <div aria-hidden="true">
        {layout === "page" && (
          <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-primary/20">
            <div className="h-full bg-primary motion-safe:w-1/3 motion-safe:animate-[loading-slide_1.3s_ease-in-out_infinite]" />
          </div>
        )}
        <LoadingLayout layout={layout} />
      </div>
    </div>
  );
}
