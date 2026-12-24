import React from "react";
import { cn } from "@/lib/utils";

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      "font-sans text-xs font-semibold uppercase tracking-wide text-[#293A50]",
      className,
    )}
    {...props}
  />
));
Label.displayName = "Label";
