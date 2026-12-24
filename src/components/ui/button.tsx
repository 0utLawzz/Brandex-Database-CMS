import React from "react";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

export const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-lg font-sans font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C63D33]/30 disabled:opacity-50 disabled:pointer-events-none cursor-pointer whitespace-nowrap",
  {
    variants: {
      variant: {
        primary: "bg-[#C63D33] text-white hover:bg-[#A82F28] border border-transparent shadow-sm",
        secondary: "bg-[#0F766E] text-white hover:bg-[#115E59] border border-transparent shadow-sm",
        accent: "bg-[#805D33] text-white hover:bg-[#6E4F2A] border border-transparent shadow-sm",
        destructive: "bg-[#C63D33] text-white hover:bg-[#A82F28] border border-transparent shadow-sm",
        outline: "bg-white text-[#293A50] border border-[#C7D2DF] hover:bg-[#EAF0F5]",
        ghost: "bg-transparent text-[#293A50] border border-transparent hover:bg-[#EAF0F5]",
      },
      size: {
        sm: "px-3 py-1.5 text-xs",
        md: "px-4 py-2 text-sm",
        lg: "px-6 py-3 text-base",
        icon: "p-2",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
