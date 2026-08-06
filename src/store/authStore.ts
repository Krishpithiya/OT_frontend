import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getRoleById } from "@/data/roles";
import type { BackendLoginSession } from "@/lib/api/auth";
import type { RoleId, User } from "@/types/hms";

interface AuthState {
  user: User | null;
  login: (email: string, password: string, roleId: RoleId) => boolean;
  loginWithSession: (roleId: RoleId, session: BackendLoginSession) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,

      login: (email, password, roleId) => {
        const role = getRoleById(roleId);
        if (!role) return false;
        if (email !== role.email || password !== role.password) return false;

        set({
          user: {
            email: role.email,
            role: roleId,
            displayName: role.displayName,
            loginAt: new Date().toISOString(),
          },
        });
        return true;
      },

      loginWithSession: (roleId, session) => {
        const role = getRoleById(roleId);
        set({
          user: {
            email: session.email || role?.email || "",
            role: roleId,
            displayName: session.displayName || role?.displayName || "User",
            loginAt: new Date().toISOString(),
            accessToken: session.accessToken,
            refreshToken: session.refreshToken,
            userId: session.userId,
            userType: session.userType,
            clinicId: session.clinicId,
            pharmacyId: session.pharmacyId,
            labId: session.labId,
          },
        });
      },

      logout: () => set({ user: null }),
    }),
    { name: "medicore-auth" },
  ),
);
