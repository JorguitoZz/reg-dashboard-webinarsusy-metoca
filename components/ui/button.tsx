import * as React from "react";
import { cn } from "@/lib/utils";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "default" | "outline" };
export const Button = ({ className, variant = "default", ...p }: Props) => (
  <button
    className={cn(
      "inline-flex h-9 items-center justify-center rounded-md px-3 text-sm font-medium transition-colors",
      "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50",
      variant === "default"
        ? "bg-primary text-primary-foreground hover:opacity-90"
        : "border border-border bg-card hover:bg-muted",
      className
    )}
    {...p}
  />
);
