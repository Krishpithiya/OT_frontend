import api from "./api";
import type { SurgeryRequest, SurgeryRequestStatus } from "@/types/ot";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export const surgeryRequestService = {
  // GET all surgery requests
  getAll: async (): Promise<SurgeryRequest[]> => {
    const response = await api.get<ApiResponse<SurgeryRequest[]>>(
      "/V0/OT/SurgeryRequests"
    );
    return response.data.data;
  },

  // POST create a new surgery request
  create: async (body: {
    uhid: string;
    encounterId: string;
    encounterType: string;
    patientName: string;
    age: number;
    gender: string;
    admittingDiagnosis: string;
    plannedProcedures: { name: string; code: string }[];
    specialty: string;
    urgency: string;
    pathway: string;
    requestedBy: string;
    requestedByName: string;
    implantAnticipated: boolean;
    icuRequired: boolean;
    bloodRequired: boolean;
    notes: string;
  }): Promise<SurgeryRequest> => {
    const response = await api.post<ApiResponse<SurgeryRequest>>(
      "/V0/OT/SurgeryRequests",
      body
    );
    return response.data.data;
  },

  // PATCH update status (Approve / Reject / Hold)
  updateStatus: async (
    id: string,
    status: SurgeryRequestStatus,
    reviewNotes?: string
  ): Promise<SurgeryRequest> => {
    const response = await api.patch<ApiResponse<SurgeryRequest>>(
      `/V0/OT/SurgeryRequests/${id}/status`,
      { status, reviewNotes }
    );
    return response.data.data;
  },
};