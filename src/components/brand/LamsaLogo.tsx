import React from "react";

interface LamsaLogoProps {
  variant?: "dark" | "light";
  showSubtitle?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: { box: 32, title: "text-base", sub: "text-[10px]" },
  md: { box: 38, title: "text-lg", sub: "text-[11px]" },
  lg: { box: 44, title: "text-xl", sub: "text-xs" },
};

export function LamsaLogo({
  variant = "dark",
  showSubtitle = true,
  size = "md",
  className = "",
}: LamsaLogoProps) {
  const dims = SIZE_MAP[size];
  const isLight = variant === "light";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={dims.box}
        height={dims.box}
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Rounded card silhouette */}
        <rect
          x="2"
          y="4"
          width="40"
          height="36"
          rx="11"
          fill={isLight ? "#FFFFFF" : "#0B0B0D"}
        />
        {/* Subtle inner architectural Kufi frame line */}
        <rect
          x="6.5"
          y="8.5"
          width="31"
          height="27"
          rx="7.5"
          stroke={isLight ? "#0B0B0D" : "#FFFFFF"}
          strokeOpacity={isLight ? "0.14" : "0.16"}
          strokeWidth="1.5"
        />
        {/* Geometric Kufi "Lamsa" card bar */}
        <path
          d="M12.5 29.5H24.5C26.1569 29.5 27.5 28.1569 27.5 26.5V22.5"
          stroke={isLight ? "#0B0B0D" : "#FEFCE8"}
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Electric Yellow touch / stamp pulse */}
        <circle cx="29.5" cy="15.5" r="5" fill="#FACC15" />
        <circle
          cx="29.5"
          cy="15.5"
          r="8.25"
          stroke="#FACC15"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        {/* Secondary mini stamp dots */}
        <circle
          cx="14"
          cy="16"
          r="2"
          fill={isLight ? "#0B0B0D" : "#FEFCE8"}
          fillOpacity="0.7"
        />
        <circle
          cx="19.5"
          cy="16"
          r="2"
          fill={isLight ? "#0B0B0D" : "#FEFCE8"}
          fillOpacity="0.4"
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-bold ${dims.title} ${
            isLight ? "text-white" : "text-navy"
          }`}
        >
          لمسة كارد
        </span>
        {showSubtitle ? (
          <span
            className={`font-num mt-0.5 font-medium ${dims.sub} ${
              isLight ? "text-white/70" : "text-muted"
            }`}
          >
            LamsaCard
          </span>
        ) : null}
      </span>
    </span>
  );
}
