import {
  Activity,
  Briefcase,
  ClipboardList,
  FlaskConical,
  HeartPulse,
  Landmark,
  Pill,
  Receipt,
  ScanLine,
  Scissors,
  Server,
  Shield,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Truck,
  UserCheck,
  Users,
  Utensils,
  Wind,
} from "lucide-react";
import type { Role, RoleCategory, RoleCategoryBadgeStyle, RoleId } from "@/types/hms";

export const ROLES: Role[] = [
  { id: "admin", label: "System Administrator", icon: ShieldCheck, email: "ADMIN-001", password: "Admin@123", displayName: "System Admin", category: "admin" },
  { id: "doctor", label: "Doctor", icon: Stethoscope, email: "aarav@gmail.com", password: "Test@1234", displayName: "Dr. Aarav Rajput", category: "clinical" },
  { id: "nurse", label: "Staff Nurse", icon: HeartPulse, email: "NRS-001", password: "Nurse@123", displayName: "Nurse Patel", category: "clinical" },
  { id: "nurse_head", label: "Head Nurse", icon: UserCheck, email: "HN-001", password: "HNurse@123", displayName: "Head Nurse Mehta", category: "clinical" },
  { id: "reception", label: "Receptionist", icon: ClipboardList, email: "RCP-001", password: "Recep@123", displayName: "Reception Desk", category: "support" },
  { id: "pharmacist", label: "Pharmacist", icon: Pill, email: "PH-001", password: "Pharm@123", displayName: "Pharmacy Lead", category: "clinical" },
  { id: "lab", label: "Lab Technician", icon: FlaskConical, email: "LAB-001", password: "Lab@123", displayName: "Lab Tech Kumar", category: "clinical" },
  { id: "radiology", label: "Radiologist", icon: ScanLine, email: "RAD-001", password: "Radio@123", displayName: "Dr. Radiologist", category: "clinical" },
  { id: "billing", label: "Billing Executive", icon: Receipt, email: "BIL-001", password: "Bill@123", displayName: "Billing Officer", category: "finance" },
  { id: "ot_tech", label: "OT Technician", icon: Scissors, email: "OT-001", password: "OT@123", displayName: "OT Technician", category: "clinical" },
  { id: "anaes", label: "Anaesthesiologist", icon: Wind, email: "AN-001", password: "Anaes@123", displayName: "Dr. Anaesthesia", category: "clinical" },
  { id: "dietitian", label: "Clinical Dietitian", icon: Utensils, email: "DT-001", password: "Diet@123", displayName: "Dietitian Rao", category: "clinical" },
  { id: "physio", label: "Physiotherapist", icon: Activity, email: "PT-001", password: "Physio@123", displayName: "Physio Singh", category: "clinical" },
  { id: "social", label: "Medical Social Worker", icon: Users, email: "SW-001", password: "Social@123", displayName: "Social Worker", category: "support" },
  { id: "hr", label: "HR Manager", icon: Briefcase, email: "HR-001", password: "HR@123", displayName: "HR Manager", category: "admin" },
  { id: "accounts", label: "Accounts Manager", icon: Landmark, email: "ACC-001", password: "Acc@123", displayName: "Accounts Head", category: "finance" },
  { id: "it_admin", label: "IT Administrator", icon: Server, email: "IT-001", password: "IT@123", displayName: "IT Admin", category: "admin" },
  { id: "housekeep", label: "Housekeeping Supervisor", icon: Sparkles, email: "HK-001", password: "HK@123", displayName: "Housekeeping Sup.", category: "support" },
  { id: "security", label: "Security Officer", icon: Shield, email: "SEC-001", password: "Sec@123", displayName: "Security Officer", category: "support" },
  { id: "ambulance", label: "Ambulance Coordinator", icon: Truck, email: "AMB-001", password: "Amb@123", displayName: "Ambulance Coord.", category: "support" },
];

const ROLE_CATEGORY_STYLES: Record<RoleCategory, RoleCategoryBadgeStyle> = {
  clinical: { bg: "bg-brand-primary/10", border: "border-brand-primary/20", text: "text-brand-primary" },
  finance: { bg: "bg-brand-secondary/10", border: "border-brand-secondary/20", text: "text-brand-secondary" },
  admin: { bg: "bg-brand-neutral/10", border: "border-brand-neutral/20", text: "text-brand-neutral" },
  support: { bg: "bg-brand-primary/10", border: "border-brand-primary/20", text: "text-brand-primary" },
};

export function getRoleById(id: RoleId): Role | undefined {
  return ROLES.find((r) => r.id === id);
}

export function getRoleCategoryStyle(category: RoleCategory): RoleCategoryBadgeStyle {
  return ROLE_CATEGORY_STYLES[category];
}
