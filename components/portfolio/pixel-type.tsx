import type { CSSProperties } from "react";
import styles from "./pixel-type.module.css";

export function PixelType({ children, roll = false }: { children: string; roll?: boolean }) {
  let index = 0;
  return (
    <span className={roll ? styles.roll : styles.title}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {children.split(" ").map((word, i) => (
          <span key={i}>
            {i > 0 && " "}
            <span className={styles.word}>
              {Array.from(word, (letter, j) => (
                <span key={j} className={styles.letter} style={{ "--i": index++ } as CSSProperties}>
                  {letter}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
