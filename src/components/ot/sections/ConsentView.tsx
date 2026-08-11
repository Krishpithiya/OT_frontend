"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { getCaseById } from "@/lib/ot/mockStore";
import { useOtStore } from "@/store/otStore";
import { useOtCaseSectionNav } from "../shared/OtCaseSectionContext";
import { useCaseFromParams } from "../shared/useCaseFromParams";
import { oc } from "../otStyles";
import {
  Loader2,
  Lock,
  FileCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  ShieldAlert,
  PenTool,
  Upload,
  UploadCloud,
  User,
  ShieldCheck,
  Globe,
  UserCheck,
  FileText,
  X,
  Eye,
  Check,
  AlertOctagon
} from "lucide-react";

export interface ConsentRecord {
  _id?: string;
  consentId?: string;
  consentNumber?: string;
  caseId: string;
  consentType: "Surgical" | "Anaesthesia" | "Blood Transfusion" | "High Risk / ICU" | "Specimen Retention" | string;
  status: "Pending" | "Obtained" | "Refused" | "Waived (Emergency)";
  informedConsentVerified?: boolean;
  languageOfConsent?: string;
  interpreterPresent?: boolean;
  interpreterName?: string;
  signatoryRole?: "Patient" | "Legal Guardian" | "Next of Kin" | "Power of Attorney";
  signatoryName?: string;
  signatoryRelationship?: string;
  signedBy?: string;
  witnessName?: string;
  witnessId?: string;
  explainingClinician?: string;
  signedAt?: string;
  signatureType?: "digital_canvas" | "scanned_pdf" | "paper_verbal";
  signatureData?: string | null;
  documentUrl?: string | null;
  emergencyWaiver?: {
    isWaived: boolean;
    reason?: string;
    approvedBy?: string;
    timestamp?: string;
  };
  version?: number;
}

const REQUIRED_CONSENT_DEFINITIONS = [
  {
    type: "Surgical",
    label: "Surgical Procedure Consent",
    mandatory: true,
    description: "Mandatory authorization for surgical incision, procedure, and intraoperative modifications.",
  },
  {
    type: "Anaesthesia",
    label: "Anaesthesia & Sedation Consent",
    mandatory: true,
    description: "Mandatory authorization for general, regional, or local anaesthetic administration and airway management.",
  },
  {
    type: "Blood Transfusion",
    label: "Blood & Blood Product Transfusion Consent",
    mandatory: false,
    description: "Authorization for packed red cells, plasma, platelets, or autologous blood administration if required.",
  },
  {
    type: "High Risk / ICU",
    label: "High Risk / Post-Op ICU Transfer Consent",
    mandatory: false,
    description: "Acknowledges elevated surgical morbidity/mortality risk and planned post-operative ICU care.",
  },
  {
    type: "Specimen Retention",
    label: "Tissue & Specimen Retention Consent",
    mandatory: false,
    description: "Consent for histopathological examination, tissue retention, and diagnostic pathology analysis.",
  },
];

export function ConsentView({ caseId }: { caseId: string }) {
  const { caseData } = useCaseFromParams();
  const showToast = useOtStore((s) => s.showToast);
  const { afterSectionSave, canEditSection, getOwnerRoleName } = useOtCaseSectionNav();

  const canEdit = canEditSection("consent");
  const ownerRole = getOwnerRoleName("consent");

  const [existingConsents, setExistingConsents] = useState<ConsentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Modal / Drawer state
  const [activeModal, setActiveModal] = useState<ConsentRecord | null>(null);
  const [activeTab, setActiveTab] = useState<"esign" | "upload" | "waiver">("esign");
  const [viewingDetail, setViewingDetail] = useState<ConsentRecord | null>(null);

  // Form State inside modal
  const [formType, setFormType] = useState<string>("Surgical");
  const [formStatus, setFormStatus] = useState<"Obtained" | "Refused" | "Waived (Emergency)">("Obtained");
  const [informedConsentVerified, setInformedConsentVerified] = useState<boolean>(true);
  const [languageOfConsent, setLanguageOfConsent] = useState<string>("English");
  const [interpreterPresent, setInterpreterPresent] = useState<boolean>(false);
  const [interpreterName, setInterpreterName] = useState<string>("");
  const [signatoryRole, setSignatoryRole] = useState<"Patient" | "Legal Guardian" | "Next of Kin" | "Power of Attorney">("Patient");
  const [signatoryName, setSignatoryName] = useState<string>("");
  const [signatoryRelationship, setSignatoryRelationship] = useState<string>("Self");
  const [witnessName, setWitnessName] = useState<string>("Dr. R. Sharma");
  const [witnessId, setWitnessId] = useState<string>("EMP-8821");
  const [explainingClinician, setExplainingClinician] = useState<string>("");
  const [documentUrl, setDocumentUrl] = useState<string>("");
  const [waiverReason, setWaiverReason] = useState<string>("");

  // Canvas E-Sign state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignedCanvas, setHasSignedCanvas] = useState(false);

  const fetchConsents = useCallback(async () => {
    try {
      setLoading(true);
      const data = await otSchedulingService.getConsents(caseId);
      setExistingConsents(data || []);

      const surgical = data?.find((c: any) => c.consentType === "Surgical");
      const anaesthesia = data?.find((c: any) => c.consentType === "Anaesthesia");

      const isSatisfied =
        (surgical?.status === "Obtained" || surgical?.status === "Waived (Emergency)") &&
        (anaesthesia?.status === "Obtained" || anaesthesia?.status === "Waived (Emergency)");

      if (caseData) {
        caseData.progress = { ...(caseData.progress || {}), consentSigned: isSatisfied };
      }
      const storeCase = getCaseById(caseId);
      if (storeCase) {
        storeCase.progress = { ...(storeCase.progress || {}), consentSigned: isSatisfied };
      }
    } catch (error) {
      console.error("Failed to fetch consents:", error);
      showToast("Failed to load consent management records", "error");
    } finally {
      setLoading(false);
    }
  }, [caseId, caseData, showToast]);

  useEffect(() => {
    fetchConsents();
  }, [fetchConsents]);

  // Set clinician default from caseData when loaded
  useEffect(() => {
    if (caseData?.primarySurgeonName && !explainingClinician) {
      setExplainingClinician(caseData.primarySurgeonName);
    }
    if (caseData?.patientName && !signatoryName) {
      setSignatoryName(caseData.patientName);
    }
  }, [caseData, explainingClinician, signatoryName]);

  // Setup Canvas when canvasRef changes
  useEffect(() => {
    if (activeModal && activeTab === "esign" && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2.5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
      }
    }
  }, [activeModal, activeTab]);

  // Canvas Drawing Handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
    setHasSignedCanvas(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignedCanvas(false);
  };

  const openConsentModal = (type: string, existingRecord?: ConsentRecord) => {
    setFormType(type);
    if (existingRecord) {
      setFormStatus(existingRecord.status === "Pending" ? "Obtained" : existingRecord.status as any);
      setInformedConsentVerified(existingRecord.informedConsentVerified ?? true);
      setLanguageOfConsent(existingRecord.languageOfConsent || "English");
      setInterpreterPresent(existingRecord.interpreterPresent ?? false);
      setInterpreterName(existingRecord.interpreterName || "");
      setSignatoryRole(existingRecord.signatoryRole || "Patient");
      setSignatoryName(existingRecord.signatoryName || caseData?.patientName || "");
      setSignatoryRelationship(existingRecord.signatoryRelationship || "Self");
      setWitnessName(existingRecord.witnessName || "Dr. R. Sharma");
      setWitnessId(existingRecord.witnessId || "EMP-8821");
      setExplainingClinician(existingRecord.explainingClinician || caseData?.primarySurgeonName || "");
      setDocumentUrl(existingRecord.documentUrl || "");
      setWaiverReason(existingRecord.emergencyWaiver?.reason || "");
      if (existingRecord.status === "Waived (Emergency)") {
        setActiveTab("waiver");
      } else if (existingRecord.signatureType === "scanned_pdf" || existingRecord.documentUrl) {
        setActiveTab("upload");
      } else {
        setActiveTab("esign");
      }
    } else {
      setFormStatus("Obtained");
      setInformedConsentVerified(true);
      setLanguageOfConsent("English");
      setInterpreterPresent(false);
      setInterpreterName("");
      setSignatoryRole("Patient");
      setSignatoryName(caseData?.patientName || "");
      setSignatoryRelationship("Self");
      setWitnessName("Dr. R. Sharma");
      setWitnessId("EMP-8821");
      setExplainingClinician(caseData?.primarySurgeonName || "");
      setDocumentUrl("");
      setWaiverReason("");
      setActiveTab("esign");
    }
    setActiveModal(existingRecord || { caseId, consentType: type, status: "Pending" });
    setHasSignedCanvas(false);
  };

  const handleSaveConsent = async () => {
    if (!canEdit) return;

    if (activeTab === "esign" && !hasSignedCanvas && formStatus === "Obtained") {
      showToast("Please capture a digital tablet signature on the canvas pad before saving", "error");
      return;
    }

    if (activeTab === "upload" && !documentUrl && formStatus === "Obtained") {
      showToast("Please provide a scanned consent document URL or attachment", "error");
      return;
    }

    if (activeTab === "waiver" && !waiverReason) {
      showToast("Emergency waiver reason justification is required", "error");
      return;
    }

    let signatureData: string | null = null;
    if (activeTab === "esign" && canvasRef.current && hasSignedCanvas) {
      signatureData = canvasRef.current.toDataURL("image/png");
    }

    const payload = {
      caseId,
      consentType: formType,
      status: activeTab === "waiver" ? "Waived (Emergency)" : formStatus,
      informedConsentVerified,
      languageOfConsent,
      interpreterPresent,
      interpreterName,
      signatoryRole,
      signatoryName: signatoryName || caseData?.patientName || "Patient",
      signatoryRelationship,
      signedBy: `${signatoryRole}: ${signatoryName || caseData?.patientName || "Patient"} (${signatoryRelationship})`,
      witnessName,
      witnessId,
      explainingClinician: explainingClinician || caseData?.primarySurgeonName || "Surgeon",
      signatureType: activeTab === "waiver" ? "paper_verbal" : activeTab === "upload" ? "scanned_pdf" : "digital_canvas",
      signatureData,
      documentUrl: activeTab === "upload" ? documentUrl : null,
      emergencyWaiver:
        activeTab === "waiver"
          ? {
              isWaived: true,
              reason: waiverReason,
              approvedBy: explainingClinician || "Emergency Officer",
              timestamp: new Date().toISOString(),
            }
          : { isWaived: false, reason: "", approvedBy: "", timestamp: null },
      actorRole: "OT Coordinator",
    };

    try {
      setSubmitting(true);
      await otSchedulingService.saveConsent(caseId, payload);
      showToast(`${formType} consent updated successfully`);
      setActiveModal(null);
      await fetchConsents();
      afterSectionSave();
    } catch (error) {
      console.error("Failed to save consent:", error);
      showToast("Failed to save consent record", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Readiness Calculations
  const getConsentRecord = (type: string) => existingConsents.find((c) => c.consentType === type);

  const surgicalRec = getConsentRecord("Surgical");
  const anaesthesiaRec = getConsentRecord("Anaesthesia");

  const isSurgicalOk = surgicalRec && (surgicalRec.status === "Obtained" || surgicalRec.status === "Waived (Emergency)");
  const isAnaesthesiaOk = anaesthesiaRec && (anaesthesiaRec.status === "Obtained" || anaesthesiaRec.status === "Waived (Emergency)");
  const isMandatoryCleared = isSurgicalOk && isAnaesthesiaOk;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-slate-500" />
        <span className="ml-2 text-sm text-slate-600 font-medium">Loading Patient Consent Records...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Read-Only Header / Lock Notice */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <FileCheck className="h-6 w-6 text-indigo-600" />
            Informed Medical Consent & Legal Compliance Management
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enterprise legal consent tracking, digital signature capture, scanned verification, and clinical gatekeeping.
          </p>
        </div>

        {!canEdit && (
          <div className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
            <Lock className="h-4 w-4 text-amber-600 shrink-0" />
            <span>Read-Only Mode (Editable by <strong>{ownerRole}</strong>)</span>
          </div>
        )}
      </div>

      {/* Patient & Case Summary Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        <div className="border-r border-slate-100 pr-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Patient & UHID</span>
          <p className="text-sm font-bold text-slate-800 mt-0.5">{caseData?.patientName || "Patient"}</p>
          <p className="text-xs text-slate-500 font-mono">UHID: {caseData?.uhid || "N/A"}</p>
        </div>

        <div className="border-r border-slate-100 pr-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Case ID & Booking No</span>
          <p className="text-sm font-bold text-indigo-700 mt-0.5">{(caseData as any)?.caseNumber || caseData?.caseId || caseId}</p>
          <p className="text-xs text-slate-500 font-mono">Booking: {(caseData as any)?.requestNumber || (caseData as any)?.surgeryRequestId || "SR-20260811-0001"}</p>
        </div>

        <div className="border-r border-slate-100 pr-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Proposed Procedure</span>
          <p className="text-sm font-semibold text-slate-800 mt-0.5 truncate">{caseData?.surgeryName || "Surgical Procedure"}</p>
          <p className="text-xs text-slate-500 truncate">Diag: {caseData?.admittingDiagnosis || "Admitting Diagnosis"}</p>
        </div>

        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Clinical Team</span>
          <p className="text-xs font-medium text-slate-700 mt-0.5">Surgeon: {caseData?.primarySurgeonName || "Dr. Primary Surgeon"}</p>
          <p className="text-xs font-medium text-slate-700">Anaesthetist: {caseData?.anaesthetistName || "Dr. Anaesthetist"}</p>
        </div>
      </div>

      {/* Clinical Gatekeeping Status Banner */}
      <div
        className={`rounded-xl border p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
          isMandatoryCleared
            ? "border-emerald-200 bg-emerald-50/80 text-emerald-900"
            : "border-amber-200 bg-amber-50/90 text-amber-900"
        }`}
      >
        <div className="flex items-center gap-3">
          {isMandatoryCleared ? (
            <ShieldCheck className="h-8 w-8 text-emerald-600 shrink-0" />
          ) : (
            <ShieldAlert className="h-8 w-8 text-amber-600 shrink-0" />
          )}
          <div>
            <h4 className="text-sm font-bold">
              {isMandatoryCleared
                ? "Mandatory Consents Cleared — OT Gatekeeper Unlocked"
                : "Mandatory Consents Pending — Hard-Stop Blocker Active"}
            </h4>
            <p className="text-xs opacity-90 mt-0.5">
              {isMandatoryCleared
                ? "Surgical and Anaesthesia consents are fully obtained. Patient transport to OT floor and WHO Sign-In are authorized."
                : "Surgical and Anaesthesia consents must both be Obtained or Emergency Waived before Patient Transport to OT is permitted."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold shrink-0">
          <span className={`px-2.5 py-1 rounded-full ${isSurgicalOk ? "bg-emerald-200 text-emerald-800" : "bg-amber-200 text-amber-900"}`}>
            Surgical: {isSurgicalOk ? "OK" : "Pending"}
          </span>
          <span className={`px-2.5 py-1 rounded-full ${isAnaesthesiaOk ? "bg-emerald-200 text-emerald-800" : "bg-amber-200 text-amber-900"}`}>
            Anaesthesia: {isAnaesthesiaOk ? "OK" : "Pending"}
          </span>
        </div>
      </div>

      {/* Consents Action Table & Master Checklist */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <FileText className="h-4 w-4 text-indigo-600" />
            Standard Surgical Consent Checklist
          </h3>
          <span className="text-xs text-slate-500 font-medium">
            {existingConsents.filter((c) => c.status === "Obtained" || c.status === "Waived (Emergency)").length} / {REQUIRED_CONSENT_DEFINITIONS.length} Completed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Consent Category</th>
                <th className="py-3 px-4">Requirement</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Signatory & Role</th>
                <th className="py-3 px-4">Explaining Clinician</th>
                <th className="py-3 px-4">Language / E-Sign</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {REQUIRED_CONSENT_DEFINITIONS.map((def) => {
                const rec = getConsentRecord(def.type);
                const isObtained = rec?.status === "Obtained";
                const isWaived = rec?.status === "Waived (Emergency)";
                const isRefused = rec?.status === "Refused";

                return (
                  <tr key={def.type} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{def.label}</div>
                      <div className="text-[11px] text-slate-400 truncate max-w-xs">{def.description}</div>
                    </td>

                    <td className="py-3 px-4">
                      {def.mandatory ? (
                        <span className="inline-flex items-center gap-1 rounded bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-700 border border-rose-200">
                          Mandatory
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                          Conditional
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      {isObtained && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          Obtained
                        </span>
                      )}
                      {isWaived && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-1 text-xs font-semibold text-purple-800">
                          <AlertOctagon className="h-3.5 w-3.5 text-purple-600" />
                          Emergency Waived
                        </span>
                      )}
                      {isRefused && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-800">
                          <XCircle className="h-3.5 w-3.5 text-rose-600" />
                          Refused
                        </span>
                      )}
                      {!rec && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                          <Clock className="h-3.5 w-3.5 text-amber-600" />
                          Pending
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      {rec ? (
                        <div>
                          <div className="font-semibold text-slate-800">{rec.signatoryName || rec.signedBy}</div>
                          <div className="text-[11px] text-slate-500">
                            {rec.signatoryRole} ({rec.signatoryRelationship || "Self"})
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Not recorded</span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      {rec?.explainingClinician ? (
                        <div>
                          <div className="font-medium text-slate-800">{rec.explainingClinician}</div>
                          <div className="text-[11px] text-slate-400">Witness: {rec.witnessName || "Staff"}</div>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">--</span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      {rec ? (
                        <div>
                          <div className="flex items-center gap-1 font-medium text-slate-700">
                            <Globe className="h-3 w-3 text-slate-400" />
                            {rec.languageOfConsent || "English"}
                            {rec.interpreterPresent ? " (Interpreter)" : ""}
                          </div>
                          <div className="text-[11px] text-indigo-600 font-mono">
                            {rec.signatureType === "digital_canvas"
                              ? "E-Sign Tablet"
                              : rec.signatureType === "scanned_pdf"
                              ? "Scanned PDF"
                              : "Verbal / Paper"}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">--</span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {rec && (
                          <button
                            type="button"
                            onClick={() => setViewingDetail(rec)}
                            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5 text-slate-500" />
                            View
                          </button>
                        )}

                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => openConsentModal(def.type, rec)}
                            className="inline-flex items-center gap-1 rounded bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-700 shadow-sm"
                          >
                            <PenTool className="h-3.5 w-3.5" />
                            {rec ? "Edit" : "Record"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW DETAIL MODAL */}
      {viewingDetail && (
        <div className="fixed inset-0 z-[99999] flex items-start sm:items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 pt-16 sm:pt-20 overflow-y-auto">
          <div className="w-full max-w-lg my-auto rounded-xl border border-slate-200 bg-white p-5 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileCheck className="h-5 w-5 text-indigo-600" />
                {viewingDetail.consentType} Consent Audit Record
              </h3>
              <button onClick={() => setViewingDetail(null)} className="rounded p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700">
              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div>
                  <span className="text-[11px] text-slate-400 font-semibold uppercase">Consent ID:</span>
                  <p className="font-mono font-bold text-indigo-700">{viewingDetail.consentNumber || viewingDetail.consentId || "CON-001"}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 font-semibold uppercase">Status:</span>
                  <p className="font-bold text-slate-800">{viewingDetail.status}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 font-semibold uppercase">Signatory:</span>
                  <p className="font-semibold">{viewingDetail.signatoryName || viewingDetail.signedBy}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 font-semibold uppercase">Role & Relation:</span>
                  <p className="font-medium">{viewingDetail.signatoryRole} ({viewingDetail.signatoryRelationship || "Self"})</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 font-semibold uppercase">Explaining Doctor:</span>
                  <p className="font-medium">{viewingDetail.explainingClinician || "Dr. Surgeon"}</p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 font-semibold uppercase">Witness & ID:</span>
                  <p className="font-medium">{viewingDetail.witnessName} ({viewingDetail.witnessId || "Staff"})</p>
                </div>
              </div>

              <div>
                <span className="text-[11px] text-slate-400 font-semibold uppercase">Language & Verification:</span>
                <p className="text-slate-800 mt-0.5">
                  Explained in <strong>{viewingDetail.languageOfConsent || "English"}</strong>.
                  {viewingDetail.interpreterPresent ? ` Interpreter present: ${viewingDetail.interpreterName || "Staff Interpreter"}.` : " No interpreter needed."}
                </p>
              </div>

              {viewingDetail.signatureData && (
                <div>
                  <span className="text-[11px] text-slate-400 font-semibold uppercase mb-1 block">Digital Tablet Signature Capture:</span>
                  <div className="border border-slate-200 rounded-lg p-2 bg-slate-50 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={viewingDetail.signatureData} alt="Digital Tablet Signature" className="max-h-28 object-contain" />
                  </div>
                </div>
              )}

              {viewingDetail.documentUrl && (
                <div>
                  <span className="text-[11px] text-slate-400 font-semibold uppercase mb-1 block">Attached Scanned Document:</span>
                  <a
                    href={viewingDetail.documentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-indigo-600 font-semibold underline hover:text-indigo-800"
                  >
                    <FileText className="h-4 w-4" />
                    Open Scanned Consent Form PDF / Image
                  </a>
                </div>
              )}

              {viewingDetail.status === "Waived (Emergency)" && (
                <div className="bg-purple-50 border border-purple-200 p-3 rounded-lg text-purple-900">
                  <span className="font-bold block text-xs">Emergency Medical Waiver Details:</span>
                  <p className="text-xs mt-1">{viewingDetail.emergencyWaiver?.reason || "Patient unconscious, immediate life-saving surgery authorized."}</p>
                  <p className="text-[11px] text-purple-700 mt-1 italic">Approved By: {viewingDetail.emergencyWaiver?.approvedBy || "Emergency Officer"}</p>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setViewingDetail(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close Audit View
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RECORD / EDIT CONSENT MODAL */}
      {activeModal && (
        <div className="fixed inset-0 z-[99999] flex items-start sm:items-center justify-center bg-slate-900/65 backdrop-blur-sm p-4 pt-16 sm:pt-20 overflow-y-auto">
          <div className="w-full max-w-2xl my-auto rounded-xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5 max-h-[85vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <PenTool className="h-5 w-5 text-indigo-600" />
                  Record Informed Medical Consent — {formType}
                </h3>
                <p className="text-xs text-slate-500">
                  Legally binding clinical document recording patient consent, risks, and signature.
                </p>
              </div>
              <button onClick={() => setActiveModal(null)} className="rounded p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form Mode Selector Tabs */}
            <div className="flex items-center gap-2 rounded-lg bg-slate-100 p-1 text-xs font-medium">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("esign");
                  setFormStatus("Obtained");
                }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md transition-all ${
                  activeTab === "esign" ? "bg-white font-bold text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <PenTool className="h-4 w-4" />
                Digital E-Sign (Tablet Canvas)
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("upload");
                  setFormStatus("Obtained");
                }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md transition-all ${
                  activeTab === "upload" ? "bg-white font-bold text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Upload className="h-4 w-4" />
                Upload Scanned PDF Form
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("waiver");
                  setFormStatus("Waived (Emergency)");
                }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md transition-all ${
                  activeTab === "waiver" ? "bg-white font-bold text-purple-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <AlertOctagon className="h-4 w-4" />
                Emergency Waiver Override
              </button>
            </div>

            {/* Informed Consent Verification Checklist */}
            {activeTab !== "waiver" && (
              <div className="rounded-lg border border-indigo-100 bg-indigo-50/60 p-3 text-xs space-y-2">
                <span className="font-bold text-indigo-900 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-indigo-600" />
                  Informed Consent Compliance Checklist
                </span>
                <label className="flex items-start gap-2 text-indigo-950 font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={informedConsentVerified}
                    onChange={(e) => setInformedConsentVerified(e.target.checked)}
                    className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>
                    I confirm that the procedure, associated risks, potential complications, and alternatives have been fully explained to the patient/guardian in a language they comprehend.
                  </span>
                </label>
              </div>
            )}

            {/* Language & Interpreter Details */}
            {activeTab !== "waiver" && (
              <div className="grid gap-3 sm:grid-cols-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Language of Consent</label>
                  <select
                    className={oc.input}
                    value={languageOfConsent}
                    onChange={(e) => setLanguageOfConsent(e.target.value)}
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Marathi">Marathi</option>
                    <option value="Gujarati">Gujarati</option>
                    <option value="Tamil">Tamil</option>
                    <option value="Telugu">Telugu</option>
                    <option value="Bengali">Bengali</option>
                    <option value="Kannada">Kannada</option>
                    <option value="Malayalam">Malayalam</option>
                    <option value="Other">Other Regional</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Interpreter Present?</label>
                  <select
                    className={oc.input}
                    value={interpreterPresent ? "yes" : "no"}
                    onChange={(e) => setInterpreterPresent(e.target.value === "yes")}
                  >
                    <option value="no">No (Direct Explanation)</option>
                    <option value="yes">Yes (Medical Interpreter)</option>
                  </select>
                </div>

                {interpreterPresent && (
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Interpreter Name & Staff ID</label>
                    <input
                      className={oc.input}
                      placeholder="e.g. Ms. Anita Roy (EMP-4402)"
                      value={interpreterName}
                      onChange={(e) => setInterpreterName(e.target.value)}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Signatory Details Grid */}
            {activeTab !== "waiver" && (
              <div className="grid gap-3 sm:grid-cols-3 text-xs border-t border-slate-100 pt-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Signatory Designation</label>
                  <select
                    className={oc.input}
                    value={signatoryRole}
                    onChange={(e) => setSignatoryRole(e.target.value as any)}
                  >
                    <option value="Patient">Patient (Self)</option>
                    <option value="Legal Guardian">Legal Guardian</option>
                    <option value="Next of Kin">Next of Kin</option>
                    <option value="Power of Attorney">Power of Attorney</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Signatory Full Name</label>
                  <input
                    className={oc.input}
                    placeholder="Full legal name of person signing"
                    value={signatoryName}
                    onChange={(e) => setSignatoryName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Relationship to Patient</label>
                  <select
                    className={oc.input}
                    value={signatoryRelationship}
                    onChange={(e) => setSignatoryRelationship(e.target.value)}
                  >
                    <option value="Self">Self</option>
                    <option value="Spouse">Spouse</option>
                    <option value="Father">Father</option>
                    <option value="Mother">Mother</option>
                    <option value="Son">Son</option>
                    <option value="Daughter">Daughter</option>
                    <option value="Sibling">Sibling</option>
                    <option value="Legal Representative">Legal Representative</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Neutral Witness Name</label>
                  <input
                    className={oc.input}
                    placeholder="Staff/Doctor witness name"
                    value={witnessName}
                    onChange={(e) => setWitnessName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Witness Employee ID</label>
                  <input
                    className={oc.input}
                    placeholder="Employee ID"
                    value={witnessId}
                    onChange={(e) => setWitnessId(e.target.value)}
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Explaining Doctor / Clinician</label>
                  <input
                    className={oc.input}
                    placeholder="Doctor who explained risks"
                    value={explainingClinician}
                    onChange={(e) => setExplainingClinician(e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* TAB 1: E-SIGN CANVAS PAD */}
            {activeTab === "esign" && (
              <div className="border-t border-slate-100 pt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                    <PenTool className="h-4 w-4 text-indigo-600" />
                    Digital Tablet Signature Pad (Sign Below using Stylus or Touch)
                  </label>
                  <button
                    type="button"
                    onClick={clearCanvas}
                    className="text-xs text-rose-600 hover:text-rose-800 font-semibold underline"
                  >
                    Clear Canvas Pad
                  </button>
                </div>

                <div className="border border-slate-300 rounded-lg bg-slate-50 relative overflow-hidden">
                  <canvas
                    ref={canvasRef}
                    width={580}
                    height={160}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="w-full h-40 touch-none cursor-crosshair"
                  />

                  {!hasSignedCanvas && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-slate-400 text-xs italic font-medium">
                      Draw Patient / Guardian Signature Here...
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: SCANNED PDF UPLOAD */}
            {activeTab === "upload" && (
              <div className="border-t border-slate-100 pt-3 space-y-3 text-xs">
                <label className="font-bold text-slate-800 block">
                  Scanned Physical Consent Form Attachment (PDF / Image)
                </label>

                <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center bg-slate-50 space-y-2">
                  <UploadCloud className="h-8 w-8 text-slate-400 mx-auto" />
                  <p className="font-semibold text-slate-700">Attach Scanned Physical Signed Paper Form</p>
                  <p className="text-[11px] text-slate-400">PDF, PNG, JPG up to 10MB accepted</p>

                  <input
                    type="text"
                    className={`${oc.input} max-w-md mx-auto text-xs`}
                    placeholder="Enter document URL or file path (e.g. /uploads/consent_surgical_001.pdf)"
                    value={documentUrl}
                    onChange={(e) => setDocumentUrl(e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* TAB 3: EMERGENCY WAIVER */}
            {activeTab === "waiver" && (
              <div className="border-t border-slate-100 pt-3 space-y-3 text-xs">
                <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg text-purple-900 space-y-1">
                  <h4 className="font-bold flex items-center gap-1.5 text-sm">
                    <AlertOctagon className="h-5 w-5 text-purple-700" />
                    Emergency Medical Waiver Override
                  </h4>
                  <p className="text-xs text-purple-800">
                    This override bypasses standard patient signature when the patient is unconscious/incapacitated and no next-of-kin or legal guardian can be contacted in time to prevent imminent harm.
                  </p>
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">Clinical Justification & Emergency Override Reason *</label>
                  <textarea
                    rows={3}
                    className={oc.input}
                    placeholder="State medical emergency reason (e.g., Unconscious trauma patient, life-saving emergency laparotomy authorized under hospital emergency protocol)."
                    value={waiverReason}
                    onChange={(e) => setWaiverReason(e.target.value)}
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">Authorizing Emergency Medical Officer</label>
                  <input
                    className={oc.input}
                    placeholder="Authorizing Doctor Name & Medical Council Registration No."
                    value={explainingClinician}
                    onChange={(e) => setExplainingClinician(e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSaveConsent}
                disabled={submitting}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-sm flex items-center gap-1.5"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                Confirm & Record Consent Document
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}