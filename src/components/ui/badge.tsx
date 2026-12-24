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
    default: "bg-[#E8DFC7] text-[#0C0C0C]",
    filed: "bg-[#FBF1C7] border-[#0C0C0C] text-[#0C0C0C]",
    examination: "bg-[#FEE2E2] border-[#B91C1C] text-[#B91C1C]",
    accepted: "bg-[#E5F3EE] border-[#0D9970] text-[#0A6B52]",
    advertised: "bg-[#0D9970] border-[#0C0C0C] text-white",
    opposed: "bg-[#FEE2E2] border-[#B91C1C] text-[#B91C1C]",
    registered: "bg-[#0A6B52] border-[#0C0C0C] text-white",
    abandoned: "bg-[#E8DFC7] border-[#59554C] text-[#59554C]",
  };

  return (
    <div
      className={cn(
        "bx-badge px-2.5 py-0.5 text-[11px] whitespace-nowrap",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
