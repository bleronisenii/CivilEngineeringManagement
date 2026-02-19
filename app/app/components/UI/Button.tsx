"use client";

import * as React from "react";

type Variant = "primary" | "secondary" | "destructive";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

const base =
  "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold " +
  "transition active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed " +
  "focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-950";

const variants: Record<Variant, string> = {
  primary:
    "bg-slate-900 text-white hover:bg-slate-800 focus:ring-slate-400 " +
    "dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white",
  secondary:
    "bg-slate-200 text-slate-900 hover:bg-slate-300 focus:ring-slate-400 " +
    "dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700",
  destructive:
    "bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-300 " +
    "dark:bg-rose-600 dark:hover:bg-rose-500",
};

export default function Button({ variant = "secondary", className = "", ...props }: Props) {
  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />;
}