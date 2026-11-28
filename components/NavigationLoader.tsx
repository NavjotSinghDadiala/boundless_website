"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const SHOW_DELAY_MS = 180;
const SAFETY_TIMEOUT_MS = 8000;

/**
 * Lightweight, non-blocking top navigation progress indicator.
 * - Never blocks initial page load or fast client-side transitions (< 180ms).
 * - Appears only when an internal navigation genuinely takes longer than 180ms.
 * - Immediately clears on route change completion or safety timeout.
 */
export default function NavigationLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);

  const showTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (showTimerRef.current) {
      clearTimeout(showTimerRef.current);
      showTimerRef.current = null;
    }
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  };

  // Route transition completed — hide immediately with zero minimum duration
  useEffect(() => {
    clearTimers();
    setVisible(false);
  }, [pathname, searchParams]);

  // Listen for genuine internal navigation clicks
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      // Ignore modified clicks, right/middle clicks, or prevented events
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const target = (e.target as HTMLElement | null)?.closest("a");
      if (!target) return;
      if (target.hasAttribute("download")) return;

      const targetAttr = target.getAttribute("target");
      if (targetAttr && targetAttr !== "_self") return;

      const href = target.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("//")) return;
      if (!href.startsWith("/")) return;

      const [pathAndQuery] = href.split("#");
      const [pathPart, queryPart = ""] = pathAndQuery.split("?");

      const isApiOrAsset =
        pathPart.startsWith("/api/") ||
        pathPart.startsWith("/images/") ||
        /\.(pdf|png|jpe?g|webp|gif|svg|csv|xlsx?|zip|json)$/i.test(pathPart);
      if (isApiOrAsset) return;

      const currentQuery = searchParams?.toString() || "";
      if (pathPart === pathname && queryPart === currentQuery) {
        return;
      }

      // Reset timers on repeated clicks
      clearTimers();

      // Only reveal subtle progress bar if navigation takes > 180ms
      showTimerRef.current = setTimeout(() => {
        setVisible(true);
        safetyTimerRef.current = setTimeout(() => {
          setVisible(false);
        }, SAFETY_TIMEOUT_MS);
      }, SHOW_DELAY_MS);
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () => {
      document.removeEventListener("click", handleClick, { capture: true });
      clearTimers();
    };
  }, [pathname, searchParams]);

  if (!visible) return null;

  return (
    <div
      role="progressbar"
      aria-label="Page loading"
      className="fixed top-0 left-0 right-0 z-[99999] h-[3px] pointer-events-none overflow-hidden bg-[#3B001B]/10"
    >
      <div
        className="h-full w-2/3 rounded-r-full bg-gradient-to-r from-[#3B001B] via-[#8B1E3F] to-[#FFE878] animate-pulse"
        style={{
          boxShadow: "0 0 8px rgba(59, 0, 27, 0.35)",
        }}
      />
    </div>
  );
}
