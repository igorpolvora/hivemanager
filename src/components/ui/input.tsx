import * as React from "react";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = "text", ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={
        "h-12 w-full rounded-xl border border-slate-200 bg-transparent px-4 text-sm text-slate-950 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-100 " +
        (className ? className : "")
      }
      {...props}
    />
  )
);
Input.displayName = "Input";
