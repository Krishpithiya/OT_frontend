"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";

interface OtCaseSectionContextValue {
  caseId: string;
  isInline: boolean;
  afterSectionSave: () => void;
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
  const afterSectionSave = useCallback(() => {
    onAfterSave?.();
  }, [onAfterSave]);

  return (
    <OtCaseSectionContext.Provider value={{ caseId, isInline: true, afterSectionSave }}>
      {children}
    </OtCaseSectionContext.Provider>
  );
}

export function useOtCaseSectionNav() {
  const ctx = useContext(OtCaseSectionContext);
  const fallback = {
    caseId: null as string | null,
    isInline: false,
    isEmbeddedSection: false,
    afterSectionSave: () => {},
  };
  if (!ctx) return fallback;
  return { ...ctx, isEmbeddedSection: ctx.isInline };
}

/** @deprecated use isInline */
export const isEmbeddedSection = (ctx: ReturnType<typeof useOtCaseSectionNav>) => ctx.isInline;
