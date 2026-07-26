"use client";

import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import type React from "react";
import { cn } from "@/lib/utils";

export function Progress({
  className,
  children,
  pacingValue,
  ...props
}: ProgressPrimitive.Root.Props & { pacingValue?: number }): React.ReactElement {
  return (
    <ProgressPrimitive.Root
      className={cn("flex w-full flex-col gap-2", className)}
      data-slot="progress"
      {...props}
    >
      {children ? (
        children
      ) : (
        <ProgressTrack pacingValue={pacingValue}>
          <ProgressIndicator />
        </ProgressTrack>
      )}
    </ProgressPrimitive.Root>
  );
}

export function ProgressLabel({
  className,
  ...props
}: ProgressPrimitive.Label.Props): React.ReactElement {
  return (
    <ProgressPrimitive.Label
      className={cn("font-medium text-sm", className)}
      data-slot="progress-label"
      {...props}
    />
  );
}

export function ProgressTrack({
  className,
  pacingValue,
  children,
  ...props
}: ProgressPrimitive.Track.Props & { pacingValue?: number }): React.ReactElement {
  return (
    <ProgressPrimitive.Track
      className={cn(
        "relative block h-1.5 w-full overflow-hidden rounded-full bg-input",
        className,
      )}
      data-slot="progress-track"
      {...props}
    >
      {children}
      {pacingValue !== undefined && (
        <div
          className="absolute top-0 bottom-0 z-10 w-1 bg-foreground/40 shadow-[0_0_2px_rgba(0,0,0,0.5)]"
          style={{ left: `calc(${Math.min(Math.max(pacingValue, 0), 100)}% - 2px)` }}
          title={`Pacing marker`}
        />
      )}
    </ProgressPrimitive.Track>
  );
}

export function ProgressIndicator({
  className,
  ...props
}: ProgressPrimitive.Indicator.Props): React.ReactElement {
  return (
    <ProgressPrimitive.Indicator
      className={cn("bg-primary transition-all duration-500", className)}
      data-slot="progress-indicator"
      {...props}
    />
  );
}

export function ProgressValue({
  className,
  ...props
}: ProgressPrimitive.Value.Props): React.ReactElement {
  return (
    <ProgressPrimitive.Value
      className={cn("text-sm tabular-nums", className)}
      data-slot="progress-value"
      {...props}
    />
  );
}

export { ProgressPrimitive };
