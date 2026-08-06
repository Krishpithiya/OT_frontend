import api from "./api";
import { OtCase, OtRoom } from "../types/ot";
import { User as StaffUser } from "../types/auth";

interface ApiResponseEnvelope<T> {
  success: boolean;
  data: T;
  message: string;
}

export const otCaseService = {
  getCases: async (filters: { date?: string; status?: string; room?: string; search?: string } = {}): Promise<ApiResponseEnvelope<OtCase[]>> => {
    const response = await api.get<ApiResponseEnvelope<OtCase[]>>("/ot/cases", { params: filters });
    return response.data;
  },

  getCaseById: async (id: string): Promise<ApiResponseEnvelope<OtCase>> => {
    const response = await api.get<ApiResponseEnvelope<OtCase>>(`/ot/cases/${id}`);
    return response.data;
  },

  bookCase: async (caseData: Partial<OtCase>): Promise<ApiResponseEnvelope<OtCase>> => {
    const response = await api.post<ApiResponseEnvelope<OtCase>>("/ot/cases", caseData);
    return response.data;
  },

  updateCaseStatus: async (
    id: string,
    statusUpdate: {
      status?: string;
      lifecycleState?: string;
      phase?: string;
      delayReason?: string;
      cancellationReason?: string;
    }
  ): Promise<ApiResponseEnvelope<OtCase>> => {
    const response = await api.patch<ApiResponseEnvelope<OtCase>>(`/ot/cases/${id}/status`, statusUpdate);
    return response.data;
  },

  getRooms: async (): Promise<ApiResponseEnvelope<OtRoom[]>> => {
    const response = await api.get<ApiResponseEnvelope<OtRoom[]>>("/ot/rooms");
    return response.data;
  },

  getStaff: async (): Promise<ApiResponseEnvelope<StaffUser[]>> => {
    const response = await api.get<ApiResponseEnvelope<StaffUser[]>>("/ot/staff");
    return response.data;
  },
};
