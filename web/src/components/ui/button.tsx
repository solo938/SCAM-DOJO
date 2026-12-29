import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl text-sm font-medium transition duration-200 cursor-pointer disabled:cursor-default disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 [&_svg]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-linear-to-b from-emerald-400 to-emerald-600 text-slate-950 font-semibold shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_8px_26px_-8px_rgb(16_185_129/0.7)] hover:brightness-110",
        accent:
          "bg-linear-to-b from-orange-400 to-orange-600 text-slate-950 font-semibold shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_8px_26px_-8px_rgb(249_115_22/0.65)] hover:brightness-110",
        glass: "glass text-slate-100 hover:bg-white/10",
        ghost: "text-slate-400 hover:bg-white/5 hover:text-white",
      },
      size: { default: "h-10 px-4", sm: "h-8 px-3 text-xs", lg: "h-12 px-6 text-base" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

type Props = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild, ...props }: Props) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
