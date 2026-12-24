import React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?:
    | "filed"
    | "examination"
    | "accepted"
    | "advertised"
    | "opposed"
    | "registered"
    | "abandoned"
    | "default";
}

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  const variants = {
    default: "bg-[#EAF0F5] border-[#C7D2DF] text-[#293A50]",
    filed: "bg-[#F5EFE6] border-[#DFCEB6] text-[#805D33]",
    examination: "bg-[#FCECEB] border-[#EFC6C3] text-[#C63D33]",
    accepted: "bg-[#E7F2EF] border-[#B8DBD4] text-[#0F766E]",
    advertised: "bg-[#0F766E] border-[#0F766E] text-white",
    opposed: "bg-[#FCECEB] border-[#C63D33] text-[#C63D33]",
    registered: "bg-[#115E59] border-[#115E59] text-white",
    abandoned: "bg-[#EAF0F5] border-[#C7D2DF] text-[#53657A]",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide transition-colors whitespace-nowrap",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
