import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Card = ({ className, ...p }: ComponentProps<"div">) => (
  <div className={cn("glass rounded-2xl p-5", className)} {...p} />
);
export const CardTitle = ({ className, ...p }: ComponentProps<"h2">) => (
  <h2 className={cn("text-base font-semibold text-zinc-50", className)} {...p} />
);
export const CardDescription = ({ className, ...p }: ComponentProps<"p">) => (
  <p className={cn("text-sm text-zinc-400", className)} {...p} />
);
