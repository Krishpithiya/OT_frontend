import { API_BASE_URL } from "./config";

export type LauncherTargetApp = "pharmacy" | "lab" | "opd";

export interface BackendLoginSession {
  accessToken: string;
  refreshToken: string;
  userId: string;
  userType: string;
  email: string;
  displayName: string;
  clinicId?: string;
  pharmacyId?: string;
  labId?: string;
}

interface ApiEnvelope<T> {
  status?: number;
  /** ApiResponse stores human text in `data` and payload in `message`. */
  message?: T | string;
  data?: T | string;
  success?: boolean;
}

async function parseJson<T>(res: Response): Promise<T> {
  const body = (await res.json()) as T & { message?: string };
  if (!res.ok) {
    throw new Error(
      (body as { message?: string }).message || `Request failed (${res.status})`,
    );
  }
  return body;
}

function pickDisplayName(
  staff?: { fullName?: string },
  admin?: { name?: string },
): string {
  return staff?.fullName || admin?.name || "User";
}

function extractAdminSession(data: Record<string, unknown>): BackendLoginSession {
  const admin = data.admin as { _id?: string; name?: string; email?: string; clinicId?: string; pharmacyId?: string; labId?: string } | undefined;
  return {
    accessToken: String(data.accessToken),
    refreshToken: String(data.refreshToken),
    userId: String(admin?._id),
    userType: String(data.role || "Admin"),
    email: String(admin?.email || ""),
    displayName: pickDisplayName(undefined, admin),
    clinicId: admin?.clinicId ? String(admin.clinicId) : undefined,
    pharmacyId: admin?.pharmacyId ? String(admin.pharmacyId) : undefined,
    labId: admin?.labId ? String(admin.labId) : undefined,
  };
}

function extractStaffSession(data: Record<string, unknown>): BackendLoginSession {
  const staff = data.staff as {
    _id?: string;
    fullName?: string;
    email?: string;
    clinicId?: string;
    pharmacyId?: string;
    labId?: string;
    staffRole?: string;
  } | undefined;
  return {
    accessToken: String(data.accessToken),
    refreshToken: String(data.refreshToken),
    userId: String(staff?._id),
    userType: String(staff?.staffRole || "Staff"),
    email: String(staff?.email || ""),
    displayName: pickDisplayName(staff),
    clinicId: staff?.clinicId ? String(staff.clinicId) : undefined,
    pharmacyId: staff?.pharmacyId ? String(staff.pharmacyId) : undefined,
    labId: staff?.labId ? String(staff.labId) : undefined,
  };
}

export async function loginAdmin(
  email: string,
  password: string,
): Promise<BackendLoginSession> {
  const res = await fetch(`${API_BASE_URL}/api/V0/Admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await parseJson<Record<string, unknown>>(res);
  return extractAdminSession(data);
}

export async function loginStaff(
  email: string,
  password: string,
): Promise<BackendLoginSession> {
  const res = await fetch(`${API_BASE_URL}/api/V0/Staff/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await parseJson<Record<string, unknown>>(res);
  return extractStaffSession(data);
}

/** Try Admin login, then Staff login. */
export async function loginWithBackend(
  email: string,
  password: string,
): Promise<BackendLoginSession> {
  try {
    return await loginAdmin(email, password);
  } catch {
    return loginStaff(email, password);
  }
}

function extractLabSession(data: Record<string, unknown>): BackendLoginSession {
  const user = data.user as {
    _id?: string;
    name?: string;
    fullName?: string;
    email?: string;
    clinicId?: string;
    labId?: string;
    role?: string;
    staffRole?: string;
  } | undefined;
  return {
    accessToken: String(data.accessToken),
    refreshToken: String(data.refreshToken),
    userId: String(user?._id),
    userType: String(data.userType || user?.role || user?.staffRole || "Staff"),
    email: String(user?.email || ""),
    displayName: user?.fullName || user?.name || "User",
    clinicId: user?.clinicId ? String(user.clinicId) : undefined,
    labId: user?.labId ? String(user.labId) : undefined,
  };
}

export async function loginLab(
  emailOrPhone: string,
  password: string,
): Promise<BackendLoginSession> {
  const res = await fetch(`${API_BASE_URL}/api/V0/auth/lab-login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ emailOrPhone, password }),
  });
  const data = await parseJson<Record<string, unknown>>(res);
  return extractLabSession(data);
}

export async function loginForSsoTarget(
  targetApp: LauncherTargetApp,
  email: string,
  password: string,
): Promise<BackendLoginSession> {
  if (targetApp === "lab") {
    try {
      return await loginLab(email, password);
    } catch {
      return loginWithBackend(email, password);
    }
  }
  return loginWithBackend(email, password);
}

export interface LauncherTokenResponse {
  token: string;
  expiresAt: string;
  targetApp: LauncherTargetApp;
  clinicId?: string;
  pharmacyId?: string;
  labId?: string;
}

export async function generateLauncherToken(
  accessToken: string,
  refreshToken: string,
  targetApp: LauncherTargetApp,
  scope?: { clinicId?: string; pharmacyId?: string; labId?: string },
): Promise<LauncherTokenResponse> {
  const res = await fetch(`${API_BASE_URL}/api/V0/auth/generate-launcher-token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      "x-refresh-token": refreshToken,
    },
    body: JSON.stringify({ targetApp, ...scope }),
  });

  const body = await parseJson<ApiEnvelope<LauncherTokenResponse>>(res);
  const payload =
    typeof body.data === "object" && body.data !== null
      ? body.data
      : typeof body.message === "object" && body.message !== null
        ? body.message
        : null;
  if (!payload?.token) {
    throw new Error(
      typeof body.data === "string"
        ? body.data
        : "Failed to generate launcher token",
    );
  }
  return payload;
}
