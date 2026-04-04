import * as React from "react";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={
        "h-24 w-full rounded-xl border border-slate-200 bg-transparent px-4 py-3 text-sm text-slate-950 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-100 resize-none " +
        (className ? className : "")
      }
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";