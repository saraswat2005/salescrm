"use client";

import React from "react";

type Tone =
  | "default"
  | "primary"
  | "success"
  | "warning"
  | "error"
  | "info"
  | "teal"
  | "gray"
  | "indigo";

const TONES: Record<Tone, string> = {
  default: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
  primary: "bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300",
  success: "bg-success-100 text-success-700 dark:bg-success-500/20 dark:text-success-400",
  warning: "bg-warning-100 text-warning-700 dark:bg-warning-500/20 dark:text-warning-400",
  error: "bg-error-100 text-error-700 dark:bg-error-500/20 dark:text-error-400",
  info: "bg-info-100 text-info-700 dark:bg-info-500/20 dark:text-info-400",
  teal: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300",
  gray: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
  indigo: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300",
};

type Size = "sm" | "md" | "lg";

const SIZES: Record<Size, string> = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-2.5 py-1 text-xs",
  lg: "px-3 py-1 text-sm",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  size?: Size;
  dot?: boolean;
  dotColor?: string;
}

export function Badge({
  children,
  tone = "default",
  size = "md",
  dot = false,
  dotColor,
  className = "",
  ...props
}: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center gap-1.5 font-medium rounded-full
        ${TONES[tone]}
        ${SIZES[size]}
        ${className}
      `}
      {...props}
    >
      {dot && (
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: dotColor || "currentColor" }}
        />
      )}
      {children}
    </span>
  );
}

const STAGE_TONES: Record<string, Tone> = {
  new: "gray",
  qualified: "info",
  proposal: "primary",
  negotiation: "warning",
  won: "success",
  lost: "error",
};

export function StageBadge({ stage }: { stage: string }) {
  return <Badge tone={STAGE_TONES[stage] ?? "default"}>{stage}</Badge>;
}

export interface StatusIndicatorProps {
  status: "online" | "offline" | "busy" | "away";
  size?: "sm" | "md" | "lg";
  label?: string;
}

export function StatusIndicator({ status, size = "md", label }: StatusIndicatorProps) {
  const statusConfig = {
    online: { tone: "success" as Tone, label: "Online" },
    offline: { tone: "gray" as Tone, label: "Offline" },
    busy: { tone: "error" as Tone, label: "Busy" },
    away: { tone: "warning" as Tone, label: "Away" },
  };

  const config = statusConfig[status];
  const dotSizes = { sm: "w-1.5 h-1.5", md: "w-2 h-2", lg: "w-3 h-3" };

  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`${dotSizes[size]} rounded-full`}>
        <Badge tone={config.tone} size={size} dot />
      </span>
      {label && <span className="text-sm text-neutral-600 dark:text-neutral-400">{label}</span>}
    </span>
  );
}