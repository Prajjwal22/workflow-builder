import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border-[1px] px-4 py-1 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-primary bg-primary text-white",
        secondary:
          "border-secondary bg-secondary text-secondary-foreground ",
        coral: "border-core-coral bg-core-coral/20 text-core-coral",
        green: "border-green-500 bg-green-500/20 text-green-500",
        outline: "border-primary bg-white text-primary ",
        yellow:
          "border-core-yellow bg-core-yellow/10 text-core-yellow ",
        teal: "border-core-teal bg-core-teal/20 text-core-teal",
        lightPurple:"border-[#72579929] bg-[#72579929] text-[#725799]",
        editBg:"border-[#554370] bg-[white] text-[#554370] hover:text-white hover:bg-[#554370]",
        deleteBg:"border-[#ff5149] bg-[white] text-[#ff5149] hover:text-white hover:bg-[#ff5149]",
        whiteBg:"border-transparent bg-[white] text-[#554370] hover:text-white hover:bg-[#554370]",
        tabIconActive:"bg-primary text-white",
        tabIconDisable:"bg-light-grey text-black/70 ",
        tabIconValid:" bg-white border-[#00A4B3] text-[#00A4B3]"

        // border: 1px solid
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
