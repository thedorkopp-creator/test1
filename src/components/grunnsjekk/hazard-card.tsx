import { Droplets, Mountain, Wind, type LucideIcon } from "lucide-react";

import type { Hazard, HazardId, SwatchStyle } from "@/lib/hazards";

const ICONS: Record<HazardId, LucideIcon> = {
  kvikkleire: Mountain,
  flom: Droplets,
  radon: Wind,
};

const SWATCH_STYLES: Record<SwatchStyle, React.CSSProperties> = {
  none: {
    backgroundColor: "#ffffff",
    border: "1.5px dashed #9ca3af",
  },
  "kvikkleire-gra": {
    background:
      "repeating-linear-gradient(45deg, rgba(107, 114, 128, 0.35), rgba(107, 114, 128, 0.35) 3px, rgba(156, 163, 175, 0.15) 3px, rgba(156, 163, 175, 0.15) 6px)",
    border: "1.5px solid #6b7280",
  },
  "kvikkleire-gul": {
    background:
      "repeating-linear-gradient(45deg, rgba(245, 158, 11, 0.35), rgba(245, 158, 11, 0.35) 3px, rgba(251, 191, 36, 0.15) 3px, rgba(251, 191, 36, 0.15) 6px)",
    border: "1.5px solid #d97706",
  },
  "kvikkleire-rod": {
    background:
      "repeating-linear-gradient(45deg, rgba(220, 38, 38, 0.45), rgba(220, 38, 38, 0.45) 3px, rgba(248, 113, 113, 0.2) 3px, rgba(248, 113, 113, 0.2) 6px)",
    border: "1.5px solid #dc2626",
  },
  "flom-lilla": {
    background:
      "repeating-linear-gradient(-45deg, rgba(147, 51, 234, 0.45), rgba(147, 51, 234, 0.45) 2.5px, rgba(192, 132, 252, 0.15) 2.5px, rgba(192, 132, 252, 0.15) 5px)",
    border: "1.5px solid #9333ea",
  },
  "radon-gul": {
    backgroundColor: "rgba(250, 204, 21, 0.45)",
    border: "1px solid #eab308",
  },
  "radon-rosa": {
    backgroundColor: "rgba(244, 63, 94, 0.5)",
    border: "1px solid #e11d48",
  },
  "radon-lilla": {
    backgroundColor: "rgba(126, 34, 206, 0.75)",
    border: "1px solid #6b21a8",
  },
  "radon-gra": {
    backgroundColor: "rgba(156, 163, 175, 0.45)",
    border: "1px solid #9ca3af",
  },
};

interface HazardCardProps {
  hazard: Hazard;
}

export function HazardCard({ hazard }: HazardCardProps) {
  const Icon = ICONS[hazard.id];
  const titleId = `hazard-${hazard.id}-title`;

  return (
    <article className="rounded-lg border border-primary bg-card p-5 shadow-card">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 id={titleId} className="truncate font-display text-lg font-semibold leading-tight">
              {hazard.title}
            </h2>
            <span className="shrink-0 rounded-sm border border-border px-1.5 py-0.5 text-[0.6875rem] font-medium uppercase tracking-wide text-muted-foreground">
              {hazard.source}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">{hazard.summary}</p>
        </div>
      </div>

      <ul className="mt-4 space-y-2.5 border-t border-border pt-4">
        {hazard.legend.map((item) => (
          <li
            key={item.swatch}
            className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 text-sm"
          >
            <span
              style={SWATCH_STYLES[item.swatch]}
              className="mt-0.5 size-4 shrink-0 rounded-xs"
              aria-hidden="true"
            />
            <span>
              <span className="font-medium text-foreground">{item.label}:</span>{" "}
              <span className="text-muted-foreground">{item.text}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-4 rounded-md bg-secondary p-3.5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Kort fortalt
        </p>
        <p className="mt-1.5 text-sm leading-relaxed">{hazard.buyerAdvice}</p>
      </div>
    </article>
  );
}
