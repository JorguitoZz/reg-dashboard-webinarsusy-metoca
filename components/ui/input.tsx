import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = ({ className, ...p }: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input
    className={cn(
      "h-9 rounded-md border border-border bg-card px-3 text-sm",
      "focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary",
      className
    )}
    {...p}
  />
);
