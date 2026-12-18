"use client";
import * as React from "react";
import { cn } from "@/registry/akts/lib/cn";

export interface AuroraBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  palette?: "theme" | "northern" | "sunset" | "ocean";
  motion?: "drift" | "wave" | "pulse" | "still";
  intensity?: "subtle" | "vivid" | "dramatic";
  children?: React.ReactNode;
}

/** Layered GPU aurora backdrop driven by theme tokens or curated luminous palettes. */
export function AuroraBackground({
  palette = "theme",
  motion = "drift",
  intensity = "vivid",
  children,
  className,
  ...rest
}: AuroraBackgroundProps) {
  return (
    <div
      data-slot="aurora-background"
      data-palette={palette}
      data-motion={motion}
      data-intensity={intensity}
      className={cn("akts-aurora", className)}
      {...rest}
    >
      <div className="akts-aurora-field" aria-hidden="true">
        <i className="akts-aurora-blob akts-aurora-a" />
        <i className="akts-aurora-blob akts-aurora-b" />
        <i className="akts-aurora-blob akts-aurora-c" />
      </div>
      <div className="akts-aurora-content">{children}</div>
    </div>
  );
}
