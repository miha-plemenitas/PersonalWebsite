"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import styles from "./portfolio.module.css";

export function DrawerStack({ children }: { children: ReactNode }) {
  const stack = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const sheets = stack.current!.querySelectorAll<HTMLElement>(":scope > section");
    // A tall sheet must scroll through its last row before the next one covers it.
    function measure() {
      const heights = Array.from(sheets, (sheet) => sheet.offsetHeight);
      sheets.forEach((sheet, i) => sheet.style.setProperty("--sheet-height", heights[i] + "px"));
    }
    const observer = new ResizeObserver(measure);
    sheets.forEach((sheet) => observer.observe(sheet));
    measure();
    return () => observer.disconnect();
  }, []);

  return (
    <main className={styles.stack} ref={stack} id="portfolio-main" tabIndex={-1}>
      {children}
    </main>
  );
}
