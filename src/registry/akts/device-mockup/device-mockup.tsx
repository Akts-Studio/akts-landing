"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Lock, Plus, RotateCw, Share } from "lucide-react";
import { cn } from "@/registry/akts/lib/cn";

/** Authentic iOS / Android status bar SVGs (cellular bars, 3-arc Wi-Fi, rounded battery capsule). */
function CellularIcon() {
  return (
    <svg width="16" height="11" viewBox="0 0 16 11" fill="currentColor" aria-hidden="true">
      <rect x="0.5" y="7.5" width="2.6" height="3.5" rx="0.9" />
      <rect x="4.5" y="5.3" width="2.6" height="5.7" rx="0.9" />
      <rect x="8.5" y="2.8" width="2.6" height="8.2" rx="0.9" />
      <rect x="12.5" y="0.4" width="2.6" height="10.6" rx="0.9" />
    </svg>
  );
}

function WifiIcon() {
  return (
    <svg width="14" height="11" viewBox="0 0 16 12" fill="none" aria-hidden="true">
      <path d="M8 10.6a1.15 1.15 0 1 0 0-2.3 1.15 1.15 0 0 0 0 2.3Z" fill="currentColor" />
      <path d="M5.1 7.2a4.2 4.2 0 0 1 5.8 0" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
      <path d="M2.6 4.7a7.7 7.7 0 0 1 10.8 0" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
      <path d="M0.9 2.4a10.6 10.6 0 0 1 14.2 0" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" opacity="0.9" />
    </svg>
  );
}

function BatteryIcon({ level = 84 }: { level?: number }) {
  const fillW = Math.max(2, Math.round((Math.min(100, Math.max(5, level)) / 100) * 16.5));
  return (
    <svg width="24" height="11.5" viewBox="0 0 25 12" fill="none" aria-hidden="true">
      <rect x="0.75" y="1" width="20.5" height="10" rx="3" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.42" />
      <rect x="2.6" y="2.85" width={fillW} height="6.3" rx="1.45" fill="currentColor" />
      <path d="M22.7 4.2v3.6a1.45 1.45 0 0 0 0-3.6Z" fill="currentColor" fillOpacity="0.48" />
    </svg>
  );
}

export interface DeviceMockupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Frame kind: macOS Safari browser, titanium iPhone or Android flagship. */
  device?: "browser" | "iphone" | "android";
  /** Perspective tilt behaviour. */
  tilt?: "none" | "subtle" | "3d";
  /** full: realistic browser toolbar / mobile status bar · minimal: clean bezel */
  chrome?: "full" | "minimal";
  /** URL shown in browser mode. */
  url?: string;
  /** Time shown in mobile status bars. */
  time?: string;
  children?: React.ReactNode;
}

export const DeviceMockup = React.forwardRef<HTMLDivElement, DeviceMockupProps>(function DeviceMockup(
  {
    device = "iphone",
    tilt = "subtle",
    chrome = "full",
    url = "ui.akts.tr/panel",
    time = "09:41",
    children,
    className,
    onPointerMove,
    onPointerLeave,
    ...rest
  },
  ref,
) {
  const [rot, setRot] = React.useState({ rx: 0, ry: 0, gx: 50, gy: 20 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (tilt !== "none") {
      const r = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      const mul = tilt === "3d" ? 16 : 7;
      setRot({ rx: -ny * mul, ry: nx * mul, gx: (nx + 0.5) * 100, gy: (ny + 0.5) * 100 });
    }
    onPointerMove?.(e);
  };

  const handleLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (tilt !== "none") setRot({ rx: 0, ry: 0, gx: 50, gy: 20 });
    onPointerLeave?.(e);
  };

  const transform =
    tilt === "none"
      ? undefined
      : `perspective(1200px) rotateX(${(rot.rx + (tilt === "3d" ? 8 : 0)).toFixed(2)}deg) rotateY(${(rot.ry + (tilt === "3d" ? -10 : 0)).toFixed(2)}deg)`;

  return (
    <div
      ref={ref}
      data-slot="device-mockup"
      data-device={device}
      data-tilt={tilt}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={cn("akts-dev-stage", className)}
      {...rest}
    >
      <div
        className="akts-dev-chassis"
        style={{
          ...(transform ? { transform } : undefined),
          ["--akts-gx" as string]: `${rot.gx.toFixed(0)}%`,
          ["--akts-gy" as string]: `${rot.gy.toFixed(0)}%`,
        }}
      >
        {/* Physical side buttons for handsets */}
        {device !== "browser" && (
          <>
            <span className="akts-dev-hw akts-dev-hw-l1" aria-hidden="true" />
            <span className="akts-dev-hw akts-dev-hw-l2" aria-hidden="true" />
            <span className="akts-dev-hw akts-dev-hw-l3" aria-hidden="true" />
            <span className="akts-dev-hw akts-dev-hw-r1" aria-hidden="true" />
          </>
        )}

        <div className="akts-dev-frame">
          <div className="akts-dev-glare" aria-hidden="true" />

          {device === "browser" ? (
            <div className="akts-dev-display">
              {chrome === "full" && (
                <div className="akts-dev-bar">
                  <div className="flex items-center gap-3">
                    <div className="akts-dev-dots" aria-hidden="true">
                      <span data-c="r" /><span data-c="y" /><span data-c="g" />
                    </div>
                    <div className="hidden items-center gap-1 opacity-45 sm:flex" aria-hidden="true">
                      <ChevronLeft className="size-3.5" />
                      <ChevronRight className="size-3.5" />
                    </div>
                  </div>
                  <div className="akts-dev-url">
                    <Lock className="size-2.5 shrink-0 opacity-55" aria-hidden="true" />
                    <span className="truncate">{url}</span>
                    <RotateCw className="ml-auto size-2.5 shrink-0 opacity-45" aria-hidden="true" />
                  </div>
                  <div className="hidden items-center gap-2 opacity-45 sm:flex" aria-hidden="true">
                    <Share className="size-3.5" />
                    <Plus className="size-3.5" />
                  </div>
                </div>
              )}
              <div className="akts-dev-screen">{children}</div>
            </div>
          ) : (
            <div className="akts-dev-display">
              {chrome === "full" && (
                <div className="akts-dev-status" aria-hidden="true">
                  <span className="akts-dev-time">{time}</span>
                  {device === "iphone" ? (
                    <span className="akts-dev-island">
                      <i className="akts-dev-lens" />
                    </span>
                  ) : (
                    <span className="akts-dev-punch" />
                  )}
                  <span className="akts-dev-icons">
                    <CellularIcon />
                    <WifiIcon />
                    <BatteryIcon />
                  </span>
                </div>
              )}
              <div className="akts-dev-screen">{children}</div>
              {chrome === "full" && (
                <div className="akts-dev-home" aria-hidden="true">
                  <span className="akts-dev-pill" />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
