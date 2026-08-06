"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface WorkspaceRoleSwitcherProps<T extends string> {
  role: T;
  roles: readonly T[];
  onChange: (role: T) => void;
  className?: string;
}

export function WorkspaceRoleSwitcher<T extends string>({
  role,
  roles,
  onChange,
  className,
}: WorkspaceRoleSwitcherProps<T>) {
  return (
    <label className={cn("relative inline-flex items-center", className)}>
      <span className="mr-1.5 hidden text-xs text-slate-500 sm:inline">Role</span>
      <select
        value={role}
        onChange={(e) => onChange(e.target.value as T)}
        className="cursor-pointer appearance-none rounded-full bg-teal-100 py-1.5 pl-3 pr-8 text-xs font-bold text-teal-800 hover:bg-teal-200/80 focus:outline-none focus:ring-2 focus:ring-teal-400"
        aria-label="Workspace role"
      >
        {roles.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-teal-700"
        aria-hidden
      />
    </label>
  );
}
