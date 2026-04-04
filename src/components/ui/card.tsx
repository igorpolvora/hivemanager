import * as React from "react";

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={
        "rounded-3xl border bg-white text-slate-950 shadow-sm " +
        (className ? className : "")
      }
      {...props}
    />
  )
);
Card.displayName = "Card";
