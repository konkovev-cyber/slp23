import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useNewYear } from "@/hooks/use-new-year";

interface CanvasFlake {
  x: number;
  y: number;
  r: number;
  vy: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  alpha: number;
}

function createFlake(width: number, height: number, randomY: boolean): CanvasFlake {
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -8,
    r: 1.2 + Math.random() * 2.0,
    vy: 18 + Math.random() * 28,
    driftAmp: 8 + Math.random() * 14,
    driftFreq: 0.5 + Math.random() * 0.7,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.35 + Math.random() * 0.45,
  };
}

export default function NewYearSnowfall() {
  const { pathname } = useLocation();
  const { isNewYearEnabled } = useNewYear();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isDisabledRoute = pathname.startsWith("/admin") || pathname.startsWith("/school");
  const shouldRender = isNewYearEnabled && !isDisabledRoute;

  useEffect(() => {
    if (!shouldRender) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let isDark = document.documentElement.classList.contains("dark");

    const configureCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    configureCanvas();

    const targetCount = width >= 768 ? 32 : 16;
    const flakes: CanvasFlake[] = Array.from({ length: targetCount }, () =>
      createFlake(width, height, true)
    );

    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains("dark");
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    let resizeTimer: number | undefined;
    const handleResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        configureCanvas();
        const nextCount = width >= 768 ? 32 : 16;
        while (flakes.length < nextCount) {
          flakes.push(createFlake(width, height, true));
        }
        if (flakes.length > nextCount) {
          flakes.length = nextCount;
        }
      }, 150);
    };
    window.addEventListener("resize", handleResize, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let isHidden = document.visibilityState === "hidden";

    const draw = (now: number) => {
      if (isHidden) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * dt;
        const drawX = f.x + Math.sin(elapsed * f.driftFreq + f.phase) * f.driftAmp;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }

        ctx.beginPath();
        ctx.arc(drawX, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(255, 255, 255, ${f.alpha})`
          : `rgba(125, 200, 245, ${f.alpha})`;
        ctx.fill();

        if (!isDark && f.r > 2.3) {
          ctx.beginPath();
          ctx.arc(drawX, f.y, f.r * 0.45, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, f.alpha + 0.15)})`;
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    const handleVisibility = () => {
      isHidden = document.visibilityState === "hidden";
      if (!isHidden) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(draw);
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    if (!isHidden) {
      rafId = window.requestAnimationFrame(draw);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      themeObserver.disconnect();
    };
  }, [shouldRender]);

  if (!shouldRender) return null;
  if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[45] new-year-decor print:hidden"
    />
  );
}

interface GarlandBulbSpec {
  color: string;
  glow: string;
  dropClass: string;
  delay: string;
  visibilityClass?: string;
}

const GARLAND_PALETTE = [
  { color: "#fbbf24", glow: "rgba(251, 191, 36, 0.55)" },
  { color: "#f43f5e", glow: "rgba(244, 63, 94, 0.5)" },
  { color: "#38bdf8", glow: "rgba(56, 189, 248, 0.55)" },
  { color: "#10b981", glow: "rgba(16, 185, 129, 0.5)" },
  { color: "#fb923c", glow: "rgba(251, 146, 60, 0.55)" },
];

const DROP_PATTERN = ["mt-1", "mt-2.5", "mt-3.5", "mt-2"];
const DELAY_PATTERN = ["0s", "0.75s", "1.5s", "0.35s", "1.15s"];

const GARLAND_BULBS: GarlandBulbSpec[] = Array.from({ length: 22 }, (_, i) => {
  const tone = GARLAND_PALETTE[i % GARLAND_PALETTE.length];
  let visibilityClass = "flex";
  if (i >= 16) visibilityClass = "hidden lg:flex";
  else if (i >= 12) visibilityClass = "hidden md:flex";

  return {
    color: tone.color,
    glow: tone.glow,
    dropClass: DROP_PATTERN[i % DROP_PATTERN.length],
    delay: DELAY_PATTERN[i % DELAY_PATTERN.length],
    visibilityClass,
  };
});

export function NewYearGarland() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 right-0 top-full h-9 overflow-hidden new-year-decor print:hidden"
    >
      {/* Неискажённый повторяющийся провод с шагом 80px */}
      <svg className="absolute top-0 left-0 w-full h-3.5 text-slate-500/35 dark:text-white/25">
        <defs>
          <pattern id="ny-wire-arc" width="80" height="14" patternUnits="userSpaceOnUse">
            <path
              d="M0,1 Q40,14 80,1"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
            />
          </pattern>
        </defs>
        <rect width="100%" height="14" fill="url(#ny-wire-arc)" />
      </svg>

      {/* Объёмные стеклянные лампочки-капельки */}
      <div className="relative flex w-full items-start justify-around px-2">
        {GARLAND_BULBS.map((bulb, idx) => (
          <div
            key={idx}
            className={`${bulb.visibilityClass} flex-col items-center ${bulb.dropClass}`}
          >
            {/* Тонкий подвес к проводу */}
            <span className="w-[1px] h-1 bg-slate-500/40 dark:bg-white/30" />
            {/* Цоколь */}
            <span className="w-1.5 h-1.5 rounded-t-[2px] bg-slate-600/80 dark:bg-slate-300/75" />
            {/* Колба + ореол */}
            <span
              className="ny-bulb relative flex items-start justify-center w-2.5 h-3.5 rounded-b-full rounded-t-[40%] shadow-sm"
              style={{
                background: `radial-gradient(circle at 35% 30%, #ffffff 0%, ${bulb.color} 45%, ${bulb.color} 100%)`,
                animationDelay: bulb.delay,
              }}
            >
              {/* Мягкий ореол свечения */}
              <span
                className="pointer-events-none absolute -inset-2 rounded-full"
                style={{
                  background: `radial-gradient(circle, ${bulb.glow} 0%, transparent 70%)`,
                }}
              />
              {/* Стеклянный блик */}
              <span className="relative mt-0.5 mr-0.5 w-0.5 h-1.5 rounded-full bg-white/80" />
            </span>
          </div>
        ))}
      </div>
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
