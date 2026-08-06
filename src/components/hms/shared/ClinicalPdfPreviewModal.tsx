"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X, Printer, FileText, Copy, CheckCircle2 } from "lucide-react";
import type { ClinicalPdfDocument, ClinicalPdfSection } from "@/lib/hms/clinicalDocumentPreview";

const PRINT_STYLES = `
  * { box-sizing: border-box; }
  body { font-family: 'Inter', system-ui, sans-serif; font-size: 10pt; line-height: 1.5; color: #1a1a2e; margin: 0; padding: 24px 32px; background: #fff; }
  .ot-op-note-pdf-letterhead { text-align: center; padding-bottom: 10px; margin-bottom: 12px; border-bottom: 2px solid #0e3293; }
  .ot-op-note-pdf-hospital-name { font-size: 11pt; font-weight: 700; color: #0e3293; margin: 0; }
  .ot-op-note-pdf-main-title { font-family: Georgia, serif; font-size: 14pt; font-weight: 600; margin: 8px 0 2px; }
  .ot-op-note-pdf-ref-line { font-size: 8pt; color: #64748b; margin-bottom: 14px; }
  .ot-op-note-pdf-clinical-title { font-size: 8pt; font-weight: 700; text-transform: uppercase; color: #0e3293; border-bottom: 1px solid #e2e8f0; margin: 14px 0 6px; padding-bottom: 3px; }
  .ot-op-note-pdf-clinical-body { font-family: Georgia, serif; font-size: 10.5pt; line-height: 1.65; text-align: justify; margin: 0; white-space: pre-wrap; }
  .ot-op-note-pdf-dl-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 16px; font-size: 9pt; }
  .ot-op-note-pdf-dl-grid dt { font-weight: 600; color: #64748b; }
  .ot-op-note-pdf-dl-grid dd { margin: 0 0 4px; color: #1e293b; }
  table { width: 100%; border-collapse: collapse; font-size: 9pt; margin-top: 6px; }
  th, td { border: 1px solid #e2e8f0; padding: 4px 8px; text-align: left; }
  th { background: #f8fafc; font-weight: 700; color: #475569; }
  ul { margin: 4px 0 0 18px; font-size: 10pt; }
`;

function SectionBlock({ section }: { section: ClinicalPdfSection }) {
  if (section.type === "text") {
    return (
      <div className="ot-op-note-pdf-clinical">
        <p className="ot-op-note-pdf-clinical-title">{section.title}</p>
        <p className="ot-op-note-pdf-clinical-body">{section.body}</p>
      </div>
    );
  }
  if (section.type === "dl") {
    return (
      <div className="ot-op-note-pdf-clinical">
        <p className="ot-op-note-pdf-clinical-title">{section.title}</p>
        <dl className="ot-op-note-pdf-dl-grid">
          {section.items.map((item) => (
            <div key={item.dt}>
              <dt>{item.dt}</dt>
              <dd>{item.dd}</dd>
            </div>
          ))}
        </dl>
      </div>
    );
  }
  if (section.type === "list") {
    return (
      <div className="ot-op-note-pdf-clinical">
        <p className="ot-op-note-pdf-clinical-title">{section.title}</p>
        <ul className="ot-op-note-pdf-clinical-list">
          {section.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <div className="ot-op-note-pdf-clinical">
      <p className="ot-op-note-pdf-clinical-title">{section.title}</p>
      <table>
        <thead>
          <tr>
            {section.headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {section.rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ClinicalPdfPreviewModal({
  open,
  onClose,
  document: doc,
  previewLabel = "Clinical Document Preview",
}: {
  open: boolean;
  onClose: () => void;
  document: ClinicalPdfDocument | null;
  previewLabel?: string;
}) {
  const printRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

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
    if (!content || !doc) return;
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) return;
    win.document.write(
      `<!DOCTYPE html><html><head><title>${doc.meta.documentTitle} — ${doc.meta.documentNo}</title><style>${PRINT_STYLES}</style></head><body>${content.innerHTML}</body></html>`,
    );
    win.document.close();
    win.focus();
    win.print();
  };

  const handleCopy = async () => {
    if (!doc) return;
    await navigator.clipboard.writeText(doc.plainText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!open || !mounted || !doc) return null;

  const modal: ReactNode = (
    <div className="ot-op-note-pdf-modal" role="dialog" aria-modal="true" aria-labelledby="clinical-pdf-title">
      <div className="ot-op-note-pdf-backdrop" onClick={onClose} aria-hidden />

      <div className="ot-op-note-pdf-shell">
        <div className="ot-op-note-pdf-chrome">
          <header className="ot-op-note-pdf-header">
            <div className="ot-op-note-pdf-header-left">
              <FileText className="h-4 w-4 shrink-0 text-[#0e3293]" aria-hidden />
              <div className="min-w-0">
                <h2 id="clinical-pdf-title" className="ot-op-note-pdf-header-title">
                  {previewLabel}
                </h2>
                <p className="ot-op-note-pdf-header-meta">
                  {doc.meta.documentTitle} · {doc.meta.documentNo}
                </p>
              </div>
            </div>
            <div className="ot-op-note-pdf-header-actions">
              <button type="button" className="ot-op-note-pdf-action" onClick={handleCopy}>
                {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy text"}
              </button>
              <button type="button" className="ot-op-note-pdf-action ot-op-note-pdf-action-primary" onClick={handlePrint}>
                <Printer className="h-3.5 w-3.5" />
                Print / Save PDF
              </button>
              <button type="button" className="ot-op-note-pdf-close" onClick={onClose} aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          <div className="ot-op-note-pdf-scroll">
            <div ref={printRef} className="ot-op-note-pdf-page">
              <div className="ot-op-note-pdf-letterhead">
                <p className="ot-op-note-pdf-hospital-name">{doc.hospitalName}</p>
                <h1 className="ot-op-note-pdf-main-title">{doc.meta.documentTitle}</h1>
                {doc.meta.subtitle && <p className="ot-op-note-pdf-main-sub">{doc.meta.subtitle}</p>}
                <p className="ot-op-note-pdf-ref-line">
                  Ref: {doc.meta.documentNo}
                  {doc.meta.issuedAt && ` · ${new Date(doc.meta.issuedAt).toLocaleString("en-IN")}`}
                  {doc.meta.status && ` · ${doc.meta.status}`}
                </p>
              </div>

              <div className="ot-op-note-pdf-panel ot-op-note-pdf-panel-muted">
                <p className="ot-op-note-pdf-panel-title">Patient & encounter</p>
                <dl className="ot-op-note-pdf-dl-grid">
                  {doc.patientBlock.map((item) => (
                    <div key={item.dt}>
                      <dt>{item.dt}</dt>
                      <dd>{item.dd}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {doc.sections.map((section, i) => (
                <SectionBlock key={`${section.title}-${i}`} section={section} />
              ))}

              {doc.footer && (
                <p className="ot-op-note-pdf-page-footer">{doc.footer}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}

/** Compact trigger for opening a clinical PDF preview. */
export function ClinicalPdfOpenButton({
  label = "View PDF",
  sublabel,
  onClick,
}: {
  label?: string;
  sublabel?: string;
  onClick: () => void;
}) {
  return (
    <button type="button" className="ot-op-note-pdf-open-btn" onClick={onClick}>
      <FileText className="ot-op-note-pdf-open-icon" aria-hidden />
      <span className="ot-op-note-pdf-open-text">
        <span className="ot-op-note-pdf-open-title">{label}</span>
        {sublabel && <span className="ot-op-note-pdf-open-sub">{sublabel}</span>}
      </span>
    </button>
  );
}
