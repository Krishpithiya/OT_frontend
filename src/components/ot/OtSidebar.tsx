"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useOtStore } from "@/store/otStore";
import { ROLE_WORKSPACES, type OtNavItem } from "@/lib/ot/otRoleConfig";
import { getBoardSummary, getCaseBoardDetails } from "@/lib/ot/mockStore";
import { useOtRefresh } from "@/lib/ot/useOtData";
import type { OtRole } from "@/types/ot";

function navActive(pathname: string, href: string): boolean {
  if (href === "/ot/cases") return pathname === "/ot/cases" || pathname.startsWith("/ot/cases/");
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavBadge({ item, counts }: { item: OtNavItem; counts: { total: number; inProgress: number; blockers: number } }) {
  if (!item.badge) return null;
  const value = item.badge === "cases" ? counts.total
    : item.badge === "active" ? counts.inProgress
    : item.badge === "blockers" ? counts.blockers
    : 0;
  if (value <= 0) return null;
  const tone = item.badge === "blockers" ? "ot-nav-badge-warn" : "ot-nav-badge";
  return <span className={tone}>{value}</span>;
}

function NavLink({
  item,
  pathname,
  collapsed,
  counts,
}: {
  item: OtNavItem;
  pathname: string;
  collapsed: boolean;
  counts: { total: number; inProgress: number; blockers: number };
}) {
  const active = navActive(pathname, item.href);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      title={collapsed ? item.label : undefined}
      className={cn(
        "flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs transition-colors",
        active
          ? "bg-[#0e3293] font-bold text-white shadow-sm"
          : "font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#0e3293]",
        collapsed && "justify-center px-2",
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          <NavBadge item={item} counts={counts} />
        </>
      )}
    </Link>
  );
}

export function OtSidebar() {
  useOtRefresh(15000);
  const pathname = usePathname();
  const role = useOtStore((s) => s.role);
  const dateFilter = useOtStore((s) => s.dateFilter);
  const collapsed = useOtStore((s) => s.sidebarCollapsed);
  const toggle = useOtStore((s) => s.toggleSidebar);

  const effectiveRole: OtRole = role ?? "OT Coordinator";
  const ws = ROLE_WORKSPACES[effectiveRole] ?? ROLE_WORKSPACES["OT Coordinator"];
  const summary = getBoardSummary(dateFilter);
  const blockers = getCaseBoardDetails(dateFilter).filter((d) => d.readinessBlockers.length > 0).length;
  const counts = { total: summary.total, inProgress: summary.inProgress, blockers };

  return (
    <aside className={cn("ot-sidebar flex shrink-0 flex-col", collapsed ? "w-[68px]" : "w-60")}>
      <div className="flex items-center justify-between border-b border-[var(--rcv-border)] px-3 py-3">
        {!collapsed && (
          <Link href="/launcher" className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--rcv-text-muted)] hover:text-[#0e3293]">
            <ArrowLeft className="h-3.5 w-3.5" /> Launcher
          </Link>
        )}
        <button type="button" onClick={toggle} className="rounded-lg p-1.5 text-[var(--rcv-text-muted)] hover:bg-[var(--rcv-elevated)]" aria-label="Toggle sidebar">
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {!collapsed && (
        <div className="border-b border-[var(--rcv-border)] px-3 py-2.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--rcv-text-muted)]">Perioperative chart</p>
          <p className="mt-0.5 text-[11px] leading-snug text-[var(--rcv-text-muted)]">
            Pick a case first — all modules open from the case chart
          </p>
        </div>
      )}

      <nav className="rcv-scroll flex-1 space-y-3 overflow-y-auto p-2">
        {ws.navGroups.map((group) => (
          <div key={group.title}>
            {!collapsed && <p className="ot-nav-section-title">{group.title}</p>}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink key={item.href} item={item} pathname={pathname} collapsed={collapsed} counts={counts} />
              ))}
            </div>
          </div>
        ))}
      </nav>

    </aside>
  );
}
