"use client";

import * as React from "react";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  error?: string | null;
};

export default function Input({ className = "", error, ...props }: Props) {
  return (
    <div className="w-full">
      <input
        className={[
          "w-full rounded-xl border px-3 py-2 text-sm",
          "bg-white text-slate-900 border-slate-300",
          "dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700",
          "focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 dark:focus:ring-offset-slate-950",
          error ? "border-rose-500 focus:ring-rose-300" : "",
          className,
        ].join(" ")}
        {...props}
      />
      {error ? <p className="mt-1 text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}