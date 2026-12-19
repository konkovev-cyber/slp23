import { useLocation } from "react-router-dom";
import { useNewYear } from "@/hooks/use-new-year";

interface SnowflakeSpec {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  mobileHidden?: boolean;
}

const SNOWFLAKES: SnowflakeSpec[] = [
  { id: 1, left: "3%", size: 5, duration: "13s", delay: "-2s", opacity: 0.55 },
  { id: 2, left: "8%", size: 3, duration: "17s", delay: "-7s", opacity: 0.4, mobileHidden: true },
  { id: 3, left: "13%", size: 6, duration: "15s", delay: "-4s", opacity: 0.6 },
  { id: 4, left: "18%", size: 4, duration: "19s", delay: "-11s", opacity: 0.45, mobileHidden: true },
  { id: 5, left: "23%", size: 5, duration: "14s", delay: "-1s", opacity: 0.5 },
  { id: 6, left: "28%", size: 3, duration: "21s", delay: "-9s", opacity: 0.35, mobileHidden: true },
  { id: 7, left: "33%", size: 6, duration: "16s", delay: "-6s", opacity: 0.55 },
  { id: 8, left: "38%", size: 4, duration: "18s", delay: "-13s", opacity: 0.45, mobileHidden: true },
  { id: 9, left: "43%", size: 5, duration: "14.5s", delay: "-3s", opacity: 0.5 },
  { id: 10, left: "48%", size: 3, duration: "20s", delay: "-8s", opacity: 0.4, mobileHidden: true },
  { id: 11, left: "53%", size: 6, duration: "15.5s", delay: "-5s", opacity: 0.6 },
  { id: 12, left: "58%", size: 4, duration: "17.5s", delay: "-12s", opacity: 0.45, mobileHidden: true },
  { id: 13, left: "63%", size: 5, duration: "13.5s", delay: "-2.5s", opacity: 0.55 },
  { id: 14, left: "68%", size: 3, duration: "19.5s", delay: "-10s", opacity: 0.4, mobileHidden: true },
  { id: 15, left: "73%", size: 6, duration: "16.5s", delay: "-4.5s", opacity: 0.55 },
  { id: 16, left: "78%", size: 4, duration: "18.5s", delay: "-14s", opacity: 0.45, mobileHidden: true },
  { id: 17, left: "83%", size: 5, duration: "14s", delay: "-6.5s", opacity: 0.5 },
  { id: 18, left: "88%", size: 3, duration: "20.5s", delay: "-1.5s", opacity: 0.4, mobileHidden: true },
  { id: 19, left: "92%", size: 6, duration: "15s", delay: "-9.5s", opacity: 0.6 },
  { id: 20, left: "96%", size: 4, duration: "17s", delay: "-3.5s", opacity: 0.45, mobileHidden: true },
  { id: 21, left: "16%", size: 4, duration: "22s", delay: "-15s", opacity: 0.35, mobileHidden: true },
  { id: 22, left: "46%", size: 5, duration: "16s", delay: "-7.5s", opacity: 0.5 },
  { id: 23, left: "66%", size: 4, duration: "21s", delay: "-12.5s", opacity: 0.4, mobileHidden: true },
  { id: 24, left: "86%", size: 5, duration: "15.5s", delay: "-5.5s", opacity: 0.5 },
];

const GARLAND_BULBS = [
  { x: 40, y: 12, color: "#f59e0b", delay: "0s" },
  { x: 110, y: 15, color: "#38bdf8", delay: "0.4s" },
  { x: 180, y: 11, color: "#10b981", delay: "0.8s" },
  { x: 250, y: 15, color: "#f43f5e", delay: "1.2s" },
  { x: 320, y: 12, color: "#f59e0b", delay: "1.6s" },
  { x: 390, y: 15, color: "#38bdf8", delay: "0.2s" },
  { x: 460, y: 11, color: "#10b981", delay: "0.6s" },
  { x: 530, y: 15, color: "#f43f5e", delay: "1.0s" },
  { x: 600, y: 12, color: "#f59e0b", delay: "1.4s" },
  { x: 670, y: 15, color: "#38bdf8", delay: "1.8s" },
  { x: 740, y: 11, color: "#10b981", delay: "0.3s" },
  { x: 810, y: 15, color: "#f43f5e", delay: "0.7s" },
  { x: 880, y: 12, color: "#f59e0b", delay: "1.1s" },
  { x: 950, y: 15, color: "#38bdf8", delay: "1.5s" },
  { x: 1020, y: 11, color: "#10b981", delay: "0.5s" },
  { x: 1090, y: 15, color: "#f43f5e", delay: "0.9s" },
  { x: 1160, y: 12, color: "#f59e0b", delay: "1.3s" },
];

export default function NewYearSnowfall() {
  const { pathname } = useLocation();
  const { isNewYearEnabled } = useNewYear();

  if (!isNewYearEnabled) return null;
  if (pathname.startsWith("/admin") || pathname.startsWith("/school")) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[45] overflow-hidden new-year-decor print:hidden"
    >
      {SNOWFLAKES.map((flake) => (
        <span
          key={flake.id}
          className={`ny-snowflake absolute -top-4 rounded-full bg-sky-300/80 dark:bg-white/85 shadow-[0_0_8px_rgba(125,211,252,0.75)] dark:shadow-[0_0_8px_rgba(255,255,255,0.7)] ${flake.mobileHidden ? "hidden sm:block" : ""}`}
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        />
      ))}
    </div>
  );
}

export function NewYearGarland() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 right-0 -bottom-4 h-5 overflow-hidden new-year-decor print:hidden"
    >
      <svg
        viewBox="0 0 1200 24"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        <path
          d="M0,4 Q75,18 150,4 T300,4 T450,4 T600,4 T750,4 T900,4 T1050,4 T1200,4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          className="text-foreground/20 dark:text-white/25"
        />
        {GARLAND_BULBS.map((bulb, i) => (
          <g key={i}>
            <circle
              cx={bulb.x}
              cy={bulb.y}
              r="3.2"
              fill={bulb.color}
              className="ny-bulb"
              style={{
                animationDelay: bulb.delay,
                filter: `drop-shadow(0 0 4px ${bulb.color})`,
              }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

export function SantaHatBadge() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      className="pointer-events-none absolute -top-2.5 -right-2 w-6 h-6 rotate-12 drop-shadow-sm new-year-decor"
    >
      <path
        d="M6 21 C8 9, 17 4, 26 9 C23 13, 21 17, 23 21 Z"
        fill="#dc2626"
      />
      <circle cx="26.5" cy="9.5" r="2.8" fill="#ffffff" />
      <rect x="4.5" y="19" width="20" height="4.8" rx="2.4" fill="#ffffff" />
    </svg>
  );
}
