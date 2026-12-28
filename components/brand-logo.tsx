import Image from "next/image";

type LogoSize = "small" | "medium" | "large";

const dimensions: Record<LogoSize, { width: number; height: number }> = {
  small: { width: 60, height: 45 },
  medium: { width: 120, height: 90 },
  large: { width: 180, height: 135 },
};

export function BrandLogo({
  size = "medium",
  className = "",
  theme = "auto",
}: {
  size?: LogoSize;
  className?: string;
  theme?: "auto" | "light";
}) {
  const { width, height } = dimensions[size];

  return (
    <span className={`brand-logo ${className}`} aria-label="Miha Plemenitas logo">
      <Image
        src="/brand/miha-logo-light.svg"
        alt="Miha Plemenitas logo"
        width={width}
        height={height}
        className={`brand-logo-image${theme === "auto" ? " brand-logo-light" : ""}`}
        unoptimized
        priority={size === "large"}
      />
      {theme === "auto" && (
        <Image
          src="/brand/miha-logo-dark.svg"
          alt=""
          width={width}
          height={height}
          className="brand-logo-image brand-logo-dark"
          aria-hidden="true"
          unoptimized
          priority={size === "large"}
        />
      )}
    </span>
  );
}
