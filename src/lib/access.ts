import type { Module, RoleId } from "@/types/hms";

export function isModuleAccessible(module: Module, roleId: RoleId): boolean {
  if (roleId === "admin") return true;
  return module.roles.includes(roleId);
}

export function isModuleLocked(module: Module, roleId: RoleId): boolean {
  if (roleId === "admin") return false;
  return !module.roles.includes(roleId);
}
