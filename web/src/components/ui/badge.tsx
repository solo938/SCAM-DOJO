import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Badge = ({ className, ...p }: ComponentProps<"span">) => (
  <span
    className={cn(
      "inline-flex items-center gap-1 rounded-full border border-red-400/30 bg-red-500/10 px-2.5 py-0.5 text-xs text-red-200",
      className,
    )}
    {...p}
  />
);
