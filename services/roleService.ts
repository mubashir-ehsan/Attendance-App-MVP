import { User } from './authService';

export enum Role {
  ADMIN = 'admin',
  MANAGER = 'manager',
}

export interface Permission {
  canViewReports: boolean;
  canAddAttendance: boolean;
  canEditUsers: boolean;
  canExportData: boolean;
}

export const getUserPermissions = (user: User | null): Permission => {
  if (!user) {
    return {
      canViewReports: false,
      canAddAttendance: false,
      canEditUsers: false,
      canExportData: false,
    };
  }

  switch (user.role) {
    case Role.ADMIN:
      return {
        canViewReports: true,
        canAddAttendance: true,
        canEditUsers: true,
        canExportData: true,
      };
    case Role.MANAGER:
      return {
        canViewReports: true,
        canAddAttendance: true,
        canEditUsers: false,
        canExportData: false,
      };
    default:
      return {
        canViewReports: false,
        canAddAttendance: false,
        canEditUsers: false,
        canExportData: false,
      };
  }
};

export const hasPermission = (user: User | null, permission: keyof Permission): boolean => {
  const permissions = getUserPermissions(user);
  return permissions[permission];
};

export const canUserPerformAction = (user: User | null, action: 'viewReports' | 'addAttendance' | 'editUsers' | 'exportData'): boolean => {
  if (!user) return false;

  switch (action) {
    case 'viewReports':
      return user.role === Role.ADMIN || user.role === Role.MANAGER;
    case 'addAttendance':
      return user.role === Role.ADMIN || user.role === Role.MANAGER;
    case 'editUsers':
      return user.role === Role.ADMIN;
    case 'exportData':
      return user.role === Role.ADMIN;
    default:
      return false;
  }
};