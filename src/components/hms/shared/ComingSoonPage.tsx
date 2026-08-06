"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export function ComingSoonPage({ title, description, icon: Icon }: { title: string; description: string; icon: LucideIcon }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="mb-4 rounded-2xl bg-teal-50 p-4 text-teal-700"><Icon className="h-10 w-10" /></div>
      <span className="mb-3 rounded-full bg-teal-50 px-4 py-1 text-xs font-bold uppercase tracking-wider text-teal-700">Coming Soon</span>
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      <p className="mt-2 max-w-md text-slate-500">{description}</p>
      <Link href="/opd" className="mt-6 text-sm font-semibold text-teal-700 hover:underline">Back to OPD</Link>
    </div>
  );
}
