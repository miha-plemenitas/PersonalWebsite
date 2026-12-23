import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PixelMountains } from "@/components/portfolio/pixel-mountains";
import { Button } from "@/components/ui/button";
import portfolio from "@/components/portfolio/portfolio.module.css";
import styles from "./not-found.module.css";

const four = "M0 0h1v3h2V0h1v3h1v1H4v2H3V4H0Z";

export default function NotFound() {
  return (
    <section className={`${portfolio.portfolio} ${portfolio.hero} ${styles.missing}`}>
      <PixelMountains />
      <div className={`${portfolio.wrap} ${portfolio.heroInner}`}>
        <div className={portfolio.heroCopy}>
          <svg
            aria-hidden="true"
            className={styles.digits}
            viewBox="0 0 17 6"
            fill="currentColor"
            shapeRendering="crispEdges"
          >
            <path d={four} />
            <path fillRule="evenodd" d="M7 0h3v1h1v4h-1v1H7V5H6V1h1ZM7 1v4h3V1Z" />
            <path d={four} transform="translate(12)" />
          </svg>
          <h1>
            <span className="sr-only">404 – </span>Page not found
          </h1>
          <Button asChild className={portfolio.primary}>
            <Link href="/">
              <ArrowLeft size={17} aria-hidden="true" /> Back home
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
