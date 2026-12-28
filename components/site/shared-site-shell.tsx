"use client";

import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { RouteEffects } from "@/components/site/route-effects";
import { ScrollProgress } from "@/components/site/scroll-progress";
import { PortfolioHeader } from "@/components/portfolio/portfolio-header";

export function SharedSiteShell({
  children,
  footer,
  toolboxFooter,
}: {
  children: ReactNode;
  footer: ReactNode;
  toolboxFooter: ReactNode;
}) {
  const pathname = usePathname();

  useEffect(() => {
    // A distinct URL makes browsers refresh the tab even if they cache SVG colors.
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"][href^="/brand/"]');
    if (!icon || pathname.startsWith("/stamp")) return;

    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => {
      icon.type = "image/png";
      icon.sizes.value = "64x64";
      icon.href = scheme.matches ? "/brand/tab-white.png" : "/brand/tab-black.png";
    };
    update();
    scheme.addEventListener("change", update);
    return () => scheme.removeEventListener("change", update);
  }, [pathname]);

  if (pathname === "/" || pathname === "/merry-christmas") return children;

  const toolbox = pathname === "/toolbox" || pathname.startsWith("/toolbox/");

  return (
    <>
      <ScrollProgress />
      <PortfolioHeader />
      <RouteEffects />
      <main
        className={`shared-site-main min-h-[calc(100vh-13rem)]${toolbox ? " toolbox-site-main" : ""}`}
      >
        {children}
      </main>
      {toolbox ? toolboxFooter : footer}
    </>
  );
}
