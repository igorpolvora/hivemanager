import * as React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, disabled, variant = "default", size = "default", ...props }, ref) => {
    const baseClasses = "inline-flex items-center justify-center rounded-md font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50";
    const variantClasses = variant === "outline"
      ? "border border-slate-200 bg-transparent text-slate-900 hover:bg-slate-50"
      : variant === "ghost"
      ? "bg-transparent text-slate-900 hover:bg-slate-100"
      : "bg-slate-900 text-white hover:bg-slate-800";
    const sizeClasses = size === "sm"
      ? "h-8 px-3 text-sm"
      : "h-10 px-4 text-sm";

    return (
      <button
        ref={ref}
        disabled={disabled}
        className={`${baseClasses} ${variantClasses} ${sizeClasses} ${className || ""}`}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
