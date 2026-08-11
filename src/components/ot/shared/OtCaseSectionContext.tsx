"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import { useOtStore } from "@/store/otStore";
import { canRoleEditSection, getSectionOwnerRoleName } from "@/lib/ot/otRolePermissions";
import type { OtCaseWidgetId } from "@/lib/ot/otCaseSections";

interface OtCaseSectionContextValue {
  caseId: string;
  isInline: boolean;
  afterSectionSave: () => void;
  canEditSection: (sectionId: OtCaseWidgetId) => boolean;
  getOwnerRoleName: (sectionId: OtCaseWidgetId) => string;
}

const OtCaseSectionContext = createContext<OtCaseSectionContextValue | null>(null);

export function OtCaseSectionProvider({
  caseId,
  onAfterSave,
  children,
}: {
  caseId: string;
  onAfterSave?: () => void;
  children: ReactNode;
}) {
  const activeRole = useOtStore((s) => s.role);

  const afterSectionSave = useCallback(() => {
    onAfterSave?.();
  }, [onAfterSave]);

  const canEditSection = useCallback((sectionId: OtCaseWidgetId) => {
    return canRoleEditSection(activeRole, sectionId);
  }, [activeRole]);

  const getOwnerRoleName = useCallback((sectionId: OtCaseWidgetId) => {
    return getSectionOwnerRoleName(sectionId);
  }, []);

  return (
    <OtCaseSectionContext.Provider
      value={{ caseId, isInline: true, afterSectionSave, canEditSection, getOwnerRoleName }}
    >
      {children}
    </OtCaseSectionContext.Provider>
  );
}

export function useOtCaseSectionNav() {
  const ctx = useContext(OtCaseSectionContext);
  const activeRole = useOtStore((s) => s.role);

  const fallback = {
    caseId: null as string | null,
    isInline: false,
    isEmbeddedSection: false,
    afterSectionSave: () => {},
    canEditSection: (sectionId: OtCaseWidgetId) => canRoleEditSection(activeRole, sectionId),
    getOwnerRoleName: (sectionId: OtCaseWidgetId) => getSectionOwnerRoleName(sectionId),
  };
  if (!ctx) return fallback;
  return { ...ctx, isEmbeddedSection: ctx.isInline };
}

/** @deprecated use isInline */
export const isEmbeddedSection = (ctx: ReturnType<typeof useOtCaseSectionNav>) => ctx.isInline;
