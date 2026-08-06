import type { LucideIcon } from "lucide-react";

export type RoleId =
  | "admin"
  | "doctor"
  | "nurse"
  | "nurse_head"
  | "reception"
  | "pharmacist"
  | "lab"
  | "radiology"
  | "billing"
  | "ot_tech"
  | "anaes"
  | "dietitian"
  | "physio"
  | "social"
  | "hr"
  | "accounts"
  | "it_admin"
  | "housekeep"
  | "security"
  | "ambulance";

export type CategoryId =
  | "clinical"
  | "emergency"
  | "diagnostic"
  | "pharmacy"
  | "finance"
  | "support"
  | "admin"
  | "patient"
  | "analytics";

export type ModuleStatus = "active" | "coming";

export type RoleCategory = "clinical" | "finance" | "admin" | "support";

export type StatChangeType = "success" | "warning" | "danger";

export interface Role {
  id: RoleId;
  label: string;
  icon: LucideIcon;
  email: string;
  password: string;
  displayName: string;
  category: RoleCategory;
}

export interface Module {
  id: string;
  name: string;
  desc: string;
  icon: LucideIcon;
  cat: CategoryId;
  status: ModuleStatus;
  subs: string[];
  roles: RoleId[];
}

export interface Section {
  id: string;
  label: string;
  icon: LucideIcon;
  modules: Module[];
}

export interface CategoryStyle {
  accentLine: string;
  iconBg: string;
  iconColor: string;
}

export interface StatItem {
  id: string;
  label: string;
  value: string;
  change: string;
  changeType: StatChangeType;
}

export interface User {
  email: string;
  role: RoleId;
  displayName: string;
  loginAt: string;
  /** Backend JWT session (present when using real API login). */
  accessToken?: string;
  refreshToken?: string;
  userId?: string;
  userType?: string;
  clinicId?: string;
  pharmacyId?: string;
  labId?: string;
}

export interface RoleCategoryBadgeStyle {
  bg: string;
  border: string;
  text: string;
}
