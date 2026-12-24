import React from "react";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

export const buttonVariants = cva(
  "bx-btn disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap",
  {
    variants: {
      variant: {
        primary: "bx-btn-primary",
        secondary: "bx-btn-success",
        accent: "bg-[#D4A800] text-[#0C0C0C]",
        destructive: "bx-btn-danger",
        outline: "bx-btn-secondary",
        ghost:
          "bg-transparent text-[#0C0C0C] border-transparent shadow-none hover:bg-[#E8DFC7] hover:translate-x-0 hover:translate-y-0 hover:shadow-none",
      },
      size: {
        sm: "px-3 py-1.5 text-xs",
        md: "px-5 py-2.5 text-xs",
        lg: "px-7 py-3.5 text-sm",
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
