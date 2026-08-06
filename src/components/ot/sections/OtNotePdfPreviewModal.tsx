"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, Printer, FileText, Copy, CheckCircle2 } from "lucide-react";
import type { DetailedOpNoteDocument } from "@/lib/ot/otNoteDocumentPreview";

const PRINT_STYLES = `
  * { box-sizing: border-box; }
  body { font-family: 'Inter', system-ui, sans-serif; font-size: 10pt; line-height: 1.5; color: #1a1a2e; margin: 0; padding: 24px 32px; background: #fff; }
  .ot-op-note-pdf-letterhead { text-align: center; padding-bottom: 10px; margin-bottom: 12px; border-bottom: 2px solid #0e3293; }
  .ot-op-note-pdf-hospital-name { font-size: 11pt; font-weight: 700; color: #0e3293; margin: 0; }
  .ot-op-note-pdf-main-title { font-family: Georgia, serif; font-size: 14pt; font-weight: 600; margin: 8px 0 2px; }
  .ot-op-note-pdf-ref-line { font-size: 8pt; color: #64748b; margin-bottom: 14px; }
  .ot-op-note-pdf-clinical-title { font-size: 8pt; font-weight: 700; text-transform: uppercase; color: #0e3293; border-bottom: 1px solid #e2e8f0; margin: 14px 0 6px; padding-bottom: 3px; }
  .ot-op-note-pdf-clinical-body { font-family: Georgia, serif; font-size: 10.5pt; line-height: 1.65; text-align: justify; margin: 0; white-space: pre-wrap; }
  .ot-op-note-pdf-clinical-list { font-family: Georgia, serif; font-size: 10.5pt; margin: 4px 0 0 18px; }
  .ot-op-note-pdf-dl-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 16px; font-size: 9pt; }
  .ot-op-note-pdf-dl-grid dt { font-weight: 600; color: #64748b; }
  .ot-op-note-pdf-dl-grid dd { margin: 0 0 4px; color: #1e293b; }
`;

function statusLabel(status: string): string {
  if (status === "finalized") return "Finalized";
  if (status === "draft") return "Draft";
  return status;
}

export function OtNotePdfPreviewModal({
  open,
  onClose,
  previewDoc,
  originalDictation,
  onOriginalDictationChange,
  readOnly,
}: {
  open: boolean;
  onClose: () => void;
  previewDoc: DetailedOpNoteDocument;
  originalDictation?: string;
  onOriginalDictationChange?: (text: string) => void;
  readOnly?: boolean;
}) {
  const printRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  const label = statusLabel(previewDoc.meta.status);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    document.documentElement.classList.add("ot-op-note-modal-open");
    return () => {
      window.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
      document.documentElement.classList.remove("ot-op-note-modal-open");
    };
  }, [open, onClose]);

  const handlePrint = () => {
    const content = printRef.current;
    if (!content) return;
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) return;
    win.document.write(
      `<!DOCTYPE html><html><head><title>${previewDoc.meta.documentTitle} — ${previewDoc.meta.documentNo}</title><style>${PRINT_STYLES}</style></head><body>${content.innerHTML}</body></html>`,
    );
    win.document.close();
    win.focus();
    win.print();
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(previewDoc.plainText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!open || !mounted) return null;

  const modal = (
    <div className="ot-op-note-pdf-modal" role="dialog" aria-modal="true" aria-labelledby="ot-note-pdf-title">
      <div className="ot-op-note-pdf-backdrop" onClick={onClose} aria-hidden />

      <div className="ot-op-note-pdf-shell">
        <div className="ot-op-note-pdf-chrome">
          <header className="ot-op-note-pdf-header">
            <div className="ot-op-note-pdf-header-left">
              <FileText className="h-4 w-4 shrink-0 text-[#0e3293]" aria-hidden />
              <div className="min-w-0">
                <h2 id="ot-note-pdf-title" className="ot-op-note-pdf-header-title">
                  Operative Report Preview
                </h2>
                <p className="ot-op-note-pdf-header-meta">
                  {previewDoc.meta.documentNo} · {previewDoc.meta.caseId} · v{previewDoc.meta.version} · {label}
                </p>
              </div>
            </div>
            <div className="ot-op-note-pdf-header-actions">
              <button type="button" onClick={handleCopy} className="ot-op-note-pdf-action">
                {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{copied ? "Copied" : "Copy"}</span>
              </button>
              <button type="button" onClick={handlePrint} className="ot-op-note-pdf-action ot-op-note-pdf-action-primary">
                <Printer className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Print</span>
              </button>
              <button type="button" onClick={onClose} className="ot-op-note-pdf-close" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>
        </div>

        <div className="ot-op-note-pdf-scroll">
          <div className="ot-op-note-pdf-page" ref={printRef}>
            <div className="ot-op-note-pdf-letterhead">
              <p className="ot-op-note-pdf-hospital-name">{previewDoc.meta.hospital}</p>
              <p className="ot-op-note-pdf-dept">{previewDoc.meta.department}</p>
              <h1 className="ot-op-note-pdf-main-title">{previewDoc.meta.documentTitle}</h1>
              <p className="ot-op-note-pdf-main-sub">{previewDoc.meta.documentSubtitle}</p>
            </div>

            <div className="ot-op-note-pdf-ref-line">
              <span>Report No. {previewDoc.meta.documentNo}</span>
              <span>Case {previewDoc.meta.caseId}</span>
              <span>Version {previewDoc.meta.version}</span>
              <span className={`ot-op-note-pdf-status ot-op-note-pdf-status-${previewDoc.meta.status}`}>{label}</span>
            </div>

            <section className="ot-op-note-pdf-panel">
              <h2 className="ot-op-note-pdf-panel-title">Patient Information</h2>
              <dl className="ot-op-note-pdf-dl-grid">
                {previewDoc.patientStrip.map((r) => (
                  <div key={r.label}>
                    <dt>{r.label}</dt>
                    <dd>{r.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="ot-op-note-pdf-panel">
              <h2 className="ot-op-note-pdf-panel-title">Operative Session</h2>
              <dl className="ot-op-note-pdf-dl-grid">
                {previewDoc.operativeSession.map((r) => (
                  <div key={r.label}>
                    <dt>{r.label}</dt>
                    <dd>{r.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {previewDoc.clinicalSections.map((sec) => (
              <section key={sec.id} className="ot-op-note-pdf-clinical">
                <h2 className="ot-op-note-pdf-clinical-title">{sec.title}</h2>
                {sec.items && sec.items.length > 0 && (
                  <ul className="ot-op-note-pdf-clinical-list">
                    {sec.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
                {sec.narrative && <p className="ot-op-note-pdf-clinical-body">{sec.narrative}</p>}
              </section>
            ))}

            {previewDoc.verbatimAppendix && (
              <section className="ot-op-note-pdf-appendix">
                <h2 className="ot-op-note-pdf-clinical-title">{previewDoc.verbatimAppendix.title}</h2>
                <p className="ot-op-note-pdf-appendix-meta">
                  Capture method: {previewDoc.verbatimAppendix.captureMethod}
                  {previewDoc.meta.inputMode ? ` · ${previewDoc.meta.inputMode}` : ""}
                </p>
                {onOriginalDictationChange && !readOnly ? (
                  <textarea
                    className="ot-op-note-pdf-verbatim-edit"
                    value={originalDictation ?? previewDoc.verbatimAppendix.text}
                    onChange={(e) => onOriginalDictationChange(e.target.value)}
                    rows={5}
                  />
                ) : (
                  <p className="ot-op-note-pdf-appendix-body">{previewDoc.verbatimAppendix.text}</p>
                )}
              </section>
            )}

            <section className="ot-op-note-pdf-panel ot-op-note-pdf-panel-muted">
              <h2 className="ot-op-note-pdf-panel-title">Supplementary Documentation</h2>
              <dl className="ot-op-note-pdf-dl-grid">
                {previewDoc.supplementary.map((r) => (
                  <div key={r.label}>
                    <dt>{r.label}</dt>
                    <dd className={r.mono ? "mono" : undefined}>{r.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="ot-op-note-pdf-signature">
              <h2 className="ot-op-note-pdf-clinical-title">Surgeon Attestation</h2>
              <dl className="ot-op-note-pdf-dl-grid">
                {previewDoc.signature.map((r) => (
                  <div key={r.label}>
                    <dt>{r.label}</dt>
                    <dd>{r.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="ot-op-note-pdf-attest-text">
                I attest that this operative report accurately describes the procedure performed, findings,
                complications (if any), and post-operative instructions.
              </p>
            </section>

            <footer className="ot-op-note-pdf-page-footer">
              {previewDoc.meta.hospital} · {previewDoc.meta.standardsRef} · Generated {previewDoc.meta.generatedAt}
            </footer>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
