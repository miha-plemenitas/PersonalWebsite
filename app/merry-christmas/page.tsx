import type { Metadata } from "next";
import localFont from "next/font/local";
import { Heart, MailOpen, RotateCcw } from "lucide-react";
import styles from "./card.module.css";

const script = localFont({ src: "./GreatVibes.ttf", weight: "400" });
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
    <main lang="sl" className={styles.table}>
      <details className={styles.card}>
        <summary>
          <span className={styles.invitation}>
            <MailOpen size={18} strokeWidth={1.5} aria-hidden="true" />
            Odpri voščilnico
          </span>
          <span className={styles.reset}>
            <RotateCcw size={19} aria-hidden="true" />
            <span className="sr-only">Zapri voščilnico</span>
          </span>
        </summary>
        <div className={`${styles.greeting} ${script.className}`}>
          <h1>Vesel božič, Barbara!</h1>
          <p>
            — Tvoj Miha <Heart className={styles.heart} fill="currentColor" aria-hidden="true" />
          </p>
        </div>
      </details>
      <div className={styles.book} aria-hidden="true">
        <div className={styles.scene}>
          <div className={styles.painting} />
        </div>
        <div className={styles.cover} />
      </div>
    </main>
  );
}
