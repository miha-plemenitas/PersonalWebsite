import type { Metadata } from "next";
import localFont from "next/font/local";
import styles from "./card.module.css";

const pixel = localFont({ src: "./Jersey10-Regular.ttf", weight: "400" });
const title = "Božična voščilnica";
const description = "Nekaj zate.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: { title, description, locale: "sl_SI" },
  robots: { index: false, follow: false },
};

export default function ChristmasCard() {
  return (
    <main lang="sl" className={`${styles.table} ${pixel.className}`}>
      <details className={styles.card}>
        <summary>
          <span className={styles.invitation}>
            <svg viewBox="0 0 16 12" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M0 0h16v12H0zM1 1v1h2v1h2v1h2v1h2V4h2V3h2V2h2V1zM1 4v7h14V4h-2v1h-2v1H9v1H7V6H5V5H3V4z"
              />
            </svg>
            Odpri voščilnico
          </span>
          <span className={styles.reset}>
            <svg viewBox="0 0 14 14" aria-hidden="true">
              <path d="M1 1h2v2h2V2h6v1h2v2h1v6h-2v2H5v-2h6v-1h1V6h-1V5h-1V4H6v1H5v1h2v2H1z" />
            </svg>
            <span className="sr-only">Zapri voščilnico</span>
          </span>
        </summary>
        <div className={styles.greeting}>
          <h1>Vesel božič, Barbara!</h1>
          <p>
            — Tvoj Miha{" "}
            <svg className={styles.heart} viewBox="0 0 13 11" aria-hidden="true">
              <path d="M0 2h1V1h1V0h3v1h1v1h1V1h1V0h3v1h1v1h1v3h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v-1H5V9H4V8H3V7H2V6H1V5H0z" />
              <path fill="#ffc7a6" d="M2 2h2v1H3v1H2z" />
            </svg>
          </p>
        </div>
      </details>
      <div className={styles.envelope} aria-hidden="true">
        <div className={styles.back} />
        <div className={styles.flap} />
        <div className={styles.scene}>
          <div className={styles.painting} />
          <div className={styles.frame} />
        </div>
        <div className={styles.pocket} />
      </div>
    </main>
  );
}
