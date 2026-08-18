import api from "./api";
import { getCaseById as getCaseFromMockStore } from "@/lib/ot/mockStore";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export const otSchedulingService = {
    // GET OT configs
  getConfigs: async () => {
    const res = await api.get<ApiResponse<any[]>>("/v0/OT/admin/config");
    return res.data.data;
  },

  // PATCH update config
  updateConfig: async (key: string, value: any) => {
    const res = await api.patch<ApiResponse<any>>(`/v0/OT/admin/config/${key}`, { value });
    return res.data.data;
  },
  // GET audit timeline (all or case specific)
  getAuditLogs: async (caseId?: string) => {
    const res = await api.get<ApiResponse<any[]>>("/v0/OT/audit", {
      params: { caseId },
    });
    return res.data.data;
  },
    // GET OT analytics metrics
  getAnalytics: async (date?: string) => {
    const res = await api.get<ApiResponse<any>>("/v0/OT/analytics", {
      params: { date },
    });
    return res.data.data;
  },
    // GET incidents (all or case specific)
  getIncidents: async (caseId?: string) => {
    try {
      const res = await api.get<ApiResponse<any[]>>("/v0/OT/incidents", {
        params: caseId ? { caseId } : {},
      });
      return res.data.data ?? [];
    } catch (err) {
      console.warn("getIncidents network error:", err);
      return [];
    }
  },

  // POST raise incident
  raiseIncident: async (caseId: string, data: {
    category: string;
    severity: string;
    description: string;
    loggedBy: string;
    blocksClosure: boolean;
  }) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/incidents", {
      caseId,
      ...data,
    });
    return res.data.data;
  },
  // POST confirm zero incidents
  confirmZeroIncidents: async (caseId: string) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/incidents/confirm-zero", { caseId });
    return res.data.data;
  },
    // GET cases scheduled for today (Delays board)
  getTodayCasesForDelays: async () => {
    const res = await api.get<ApiResponse<any[]>>("/v0/OT/delays-cancellations/today-cases");
    return res.data.data;
  },

  // POST log delay
  logDelay: async (caseId: string, data: {
    reason: string;
    category: string;
    loggedBy: string;
    durationMins: number;
  }) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/delays-cancellations/log-delay", {
      caseId,
      ...data,
    });
    return res.data.data;
  },

  // POST cancel case
  cancelCase: async (caseId: string, data: {
    reason: string;
    cancelledBy: string;
  }) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/delays-cancellations/cancel-case", {
      caseId,
      ...data,
    });
    return res.data.data;
  },
    // GET operative note
  getOperativeNote: async (caseId: string) => {
    const res = await api.get<ApiResponse<any>>("/v0/OT/operative-notes", {
      params: { caseId },
    });
    return res.data.data;
  },

  // POST save operative note draft
  saveOperativeNote: async (caseId: string, noteData: {
    sections?: any;
    dictatedText?: string;
    inputMode?: string;
    createdBy: string;
    aiGenerated?: boolean;
  }) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/operative-notes", {
      caseId,
      ...noteData,
    });
    return res.data.data;
  },

  // POST generate AI note
  generateAINote: async (caseId: string, dictatedText: string, templateCode: string, createdBy: string) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/operative-notes/generate-ai", {
      caseId,
      dictatedText,
      templateCode,
      createdBy,
    });
    return res.data.data;
  },

  // POST finalize operative note
  finalizeOperativeNote: async (caseId: string, finalizedBy: string) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/operative-notes/finalize", {
      caseId,
      finalizedBy,
    });
    return res.data.data;
  },
    // GET or CREATE WHO checklist
  getWhoChecklist: async (caseId: string, type: string) => {
    const res = await api.get<ApiResponse<any>>("/v0/OT/who-checklist", {
      params: { caseId, type },
    });
    return res.data.data;
  },

  // POST save WHO checklist
  saveWhoChecklist: async (caseId: string, type: string, items: any[], signatures: any[], override?: any) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/who-checklist", {
      caseId,
      type,
      items,
      signatures,
      override,
    });
    return res.data.data;
  },
    // GET all consents for a case
  getConsents: async (caseId: string) => {
    const res = await api.get<ApiResponse<any[]>>("/v0/OT/consent", {
      params: { caseId },
    });
    return res.data.data;
  },

  // POST save consent for a case
  saveConsent: async (caseId: string, consentData: any) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/consent", {
      caseId,
      ...consentData,
    });
    return res.data.data;
  },
    // GET all transports
  getTransports: async () => {
    const res = await api.get<ApiResponse<any[]>>("/v0/OT/transport");
    return res.data.data;
  },

  // POST create transport request
  createTransport: async (caseId: string, fromLocation: string, toLocation: string, requestedBy: string, extraData?: any) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/transport", {
      caseId,
      fromLocation,
      toLocation,
      requestedBy,
      ...extraData,
    });
    return res.data.data;
  },

  // PATCH update transport status
  updateTransportStatus: async (transportId: string, status?: string, delayReason?: string, extraData?: any) => {
    const res = await api.patch<ApiResponse<any>>(`/v0/OT/transport/${transportId}`, {
      status,
      delayReason,
      ...extraData,
    });
    return res.data.data;
  },

    // GET all room blocks
  getRoomBlocks: async () => {
    const res = await api.get<ApiResponse<any[]>>("/v0/OT/blocks");
    return res.data.data;
  },

  // POST create a room block
  createRoomBlock: async (blockData: any) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/blocks", blockData);
    return res.data.data;
  },

    // GET single case by ID
  getCaseById: async (id: string | null | undefined) => {
    if (!id) return null;
    try {
      const res = await api.get<ApiResponse<any>>(`/v0/OT/scheduling/cases/${id}`);
      return res.data.data || getCaseFromMockStore(id);
    } catch (err) {
      console.warn("Backend getCaseById network error, falling back to local store:", err);
      return getCaseFromMockStore(id);
    }
  },

  // GET all OT rooms
  getRooms: async () => {
    const res = await api.get<ApiResponse<any[]>>("/v0/OT/scheduling/rooms");
    return res.data.data;
  },

  // GET cases for a specific date
  getCasesForDate: async (date: string) => {
    const res = await api.get<ApiResponse<any[]>>("/v0/OT/scheduling/cases", {
      params: { date },
    });
    return res.data.data;
  },

  // POST book a new OT case
  bookCase: async (caseData: any) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/scheduling/cases", caseData);
    return res.data.data;
  },

  // POST save intra-op timings
  saveIntraOpTimings: async (caseId: string, data: { incisionTime: string; surgeryEndTime: string; anaesthesiaEndTime: string; savedBy?: string }) => {
    const res = await api.post<ApiResponse<any>>(`/v0/OT/scheduling/cases/${caseId}/timings`, data);
    return res.data.data;
  },

  // GET Cloudinary direct upload signature
  getCloudinarySignature: async () => {
    const res = await api.get<ApiResponse<any>>("/v0/OT/scheduling/cloudinary-signature");
    return res.data.data;
  },

  // GET intra-op media for a case
  getIntraOpMedia: async (caseId: string) => {
    try {
      const res = await api.get<ApiResponse<any[]>>(`/v0/OT/scheduling/cases/${caseId}/media`);
      return res.data.data || [];
    } catch (err) {
      console.warn("Backend getIntraOpMedia network error:", err);
      return [];
    }
  },

  // POST add new intra-op media to a case
  addIntraOpMedia: async (caseId: string, mediaData: { publicId: string; url: string; thumbnailUrl?: string; mediaType?: string; caption?: string; category?: string; uploadedBy?: string }) => {
    const res = await api.post<ApiResponse<any[]>>(`/v0/OT/scheduling/cases/${caseId}/media`, mediaData);
    return res.data.data;
  },

  // DELETE intra-op media item
  deleteIntraOpMedia: async (caseId: string, mediaId: string) => {
    const res = await api.delete<ApiResponse<any[]>>(`/v0/OT/scheduling/cases/${caseId}/media/${mediaId}`);
    return res.data.data;
  },

  // GET staff (surgeons, anaesthetists, nurses)
  getStaff: async () => {
    const res = await api.get<ApiResponse<any[]>>("/v0/OT/scheduling/staff");
    return res.data.data;
  },

  // GET check room conflicts
  checkConflicts: async (roomId: string, date: string, startTime: string, endTime: string, surgeonId?: string) => {
    const res = await api.get<ApiResponse<any>>("/v0/OT/scheduling/conflicts", {
      params: { roomId, date, startTime, endTime, surgeonId },
    });
    return res.data.data;
  },

  // PATCH update case status
  updateCaseStatus: async (id: string, status: string) => {
    const res = await api.patch<ApiResponse<any>>(`/v0/OT/scheduling/cases/${id}/status`, { status });
    return res.data.data;
  },

  // ─── Staff Assignment ───
  getStaffAssignments: async (date: string, shift?: string) => {
    const res = await api.get<ApiResponse<any[]>>("/v0/OT/staff", {
      params: { date, shift },
    });
    return res.data.data;
  },

  assignStaff: async (data: {
    date: string;
    shift: string;
    roomId?: string;
    staffName: string;
    staffRole: string;
    notes?: string;
  }) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/staff", data);
    return res.data.data;
  },

  removeStaffAssignment: async (id: string) => {
    const res = await api.delete<ApiResponse<any>>(`/v0/OT/staff/${id}`);
    return res.data.data;
  },

    // ─── OT Charges ───
  getCharges: async (caseId: string) => {
    const res = await api.get<ApiResponse<any>>(`/v0/OT/charges/${caseId}`);
    return res.data.data;
  },

  autoCaptureCharges: async (caseId: string) => {
    const res = await api.post<ApiResponse<any>>(`/v0/OT/charges/${caseId}/capture`);
    return res.data.data;
  },

  updateCharges: async (caseId: string, lines: any[], status?: string) => {
    const res = await api.patch<ApiResponse<any>>(`/v0/OT/charges/${caseId}`, { lines, status });
    return res.data.data;
  },

  postChargesToBilling: async (caseId: string) => {
    const res = await api.post<ApiResponse<any>>(`/v0/OT/charges/${caseId}/post`);
    return res.data.data;
  },

    // ─── Consumables & Implants ───
  getConsumables: async (caseId: string) => {
    const res = await api.get<ApiResponse<any[]>>("/v0/OT/materials/consumables", { params: { caseId } });
    return res.data.data;
  },

  addConsumable: async (data: { caseId: string; itemName: string; qty: number; batchNo?: string; recordedBy: string }) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/materials/consumables", data);
    return res.data.data;
  },

  getImplantLogs: async (caseId: string) => {
    const res = await api.get<ApiResponse<any[]>>("/v0/OT/materials/implants", { params: { caseId } });
    return res.data.data;
  },

  logImplant: async (data: { caseId: string; implantName: string; batchNo: string; implantedSite: string; implantedBy: string; udi?: string; size?: string; cost?: number }) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/materials/implants", data);
    return res.data.data;
  },

  // ─── Specimens ───
  getSpecimens: async (caseId: string) => {
    try {
      const res = await api.get<ApiResponse<any[]>>("/v0/OT/specimens", { params: { caseId } });
      return res.data.data;
    } catch (err) {
      console.warn("getSpecimens network error (backend offline):", err);
      return [];
    }
  },
  collectSpecimen: async (data: { caseId: string; label: string; containerType?: string; collectedBy: string }) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/specimens", data);
    return res.data.data;
  },
  dispatchSpecimen: async (specimenId: string) => {
    const res = await api.patch<ApiResponse<any>>(`/v0/OT/specimens/${specimenId}/dispatch`);
    return res.data.data;
  },

  // ─── Notifications ───
  getNotifications: async (targetRole?: string) => {
    try {
      const res = await api.get<ApiResponse<any>>("/v0/OT/notifications", {
        params: { targetRole, unreadOnly: "true" },
      });
      return res.data.data;
    } catch (err) {
      console.warn("getNotifications network error (backend offline):", err);
      return { notifications: [], unreadCount: 0 };
    }
  },
  markNotificationRead: async (id: string) => {
    const res = await api.patch<ApiResponse<any>>(`/v0/OT/notifications/${id}/read`);
    return res.data.data;
  },
  markAllNotificationsRead: async (targetRole?: string) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/notifications/mark-all-read", { targetRole });
    return res.data.data;
  },
  createNotification: async (data: { event: string; message: string; targetRole: string; caseId?: string; severity?: string }) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/notifications", data);
    return res.data.data;
  },

    // ─── Post-Op Orders ───
  getPostOpOrders: async (caseId: string) => {
    const res = await api.get<ApiResponse<any>>("/v0/OT/post-op-orders", {
      params: { caseId },
    });
    return res.data.data;
  },

  savePostOpOrders: async (data: {
    caseId: string;
    instructions?: string[];
    dietOrders?: string;
    activityOrders?: string;
    medicationOrders?: string;
    authoredBy?: string;
  }) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/post-op-orders", data);
    return res.data.data;
  },

   // ─── Anaesthesia Workspace ───
  getAnaesthesiaAssessment: async (caseId: string) => {
    const res = await api.get<ApiResponse<any>>("/v0/OT/anaesthesia/assessment", {
      params: { caseId },
    });
    return res.data.data;
  },

  saveAnaesthesiaAssessment: async (data: {
    caseId: string;
    asaGrade?: string;
    airwayAssessment?: string;
    fastingStatus?: string;
    status?: string;
    conditions?: string;
    mitigationNotes?: string;
    assessedBy?: string;
  }) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/anaesthesia/assessment", data);
    return res.data.data;
  },

  getAnaesthesiaRecord: async (caseId: string) => {
    const res = await api.get<ApiResponse<any>>("/v0/OT/anaesthesia/record", {
      params: { caseId },
    });
    return res.data.data;
  },

  saveAnaesthesiaRecord: async (data: any) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/anaesthesia/record", data);
    return res.data.data;
  },

  addAnaesthesiaVital: async (data: {
    caseId: string;
    time: string;
    hr: number;
    bpSys: number;
    bpDia: number;
    spo2: number;
    etco2?: number;
  }) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/anaesthesia/vitals", data);
    return res.data.data;
  },

    // ─── OT Nurse Workspace ───
  getCounts: async (caseId: string) => {
    const res = await api.get<ApiResponse<any>>("/v0/OT/counts", { params: { caseId } });
    return res.data.data;
  },

  saveCounts: async (data: {
    caseId: string;
    items: any[];
    scrubNurseName?: string;
    circulatingNurseName?: string;
    mismatchReason?: string;
  }) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/counts", data);
    return res.data.data;
  },

  getNursingNotes: async (caseId: string) => {
    const res = await api.get<ApiResponse<any>>("/v0/OT/nursing-notes", { params: { caseId } });
    return res.data.data;
  },

  saveNursingNotes: async (data: any) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/nursing-notes", data);
    return res.data.data;
  },

    // ─── PACU & Transfers ───
  getPacuRecord: async (caseId: string) => {
    const res = await api.get<ApiResponse<any>>("/v0/OT/pacu", { params: { caseId } });
    return res.data.data;
  },

  savePacuRecord: async (data: any) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/pacu", data);
    return res.data.data;
  },

  addPacuVital: async (data: {
    caseId: string;
    time: string;
    hr: number;
    bpSys: number;
    bpDia: number;
    spo2: number;
    rr?: number;
    painScore?: number;
    nauseaScore?: string;
  }) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/pacu/vitals", data);
    return res.data.data;
  },

  getTransfer: async (caseId: string) => {
    const res = await api.get<ApiResponse<any>>("/v0/OT/transfer", { params: { caseId } });
    return res.data.data;
  },

  saveTransfer: async (data: any) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/transfer", data);
    return res.data.data;
  },

  getPreOpChecklist: async (caseId: string) => {
    const res = await api.get<ApiResponse<any>>("/v0/OT/pre-op-checklist", { params: { caseId } });
    return res.data.data;
  },

  savePreOpChecklist: async (data: { caseId: string; sections: any[]; completedBy?: string; handover?: any }) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/pre-op-checklist", data);
    return res.data.data;
  },

  getInstrumentTrays: async () => {
    const res = await api.get<ApiResponse<any[]>>("/v0/OT/instruments");
    return res.data.data;
  },

  scanInstrumentTray: async (barcode: string, caseId?: string) => {
    const res = await api.post<ApiResponse<any>>("/v0/OT/instruments/scan", { barcode, caseId });
    return res.data.data;
  },
};