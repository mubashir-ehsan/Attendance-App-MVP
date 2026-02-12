import React from 'react';
import { View, Text, Alert } from 'react-native';
import { useAuth } from './AuthProvider';
import { canUserPerformAction } from '../../services/roleService';

interface WithRoleAccessProps {
  action: 'viewReports' | 'addAttendance' | 'editUsers' | 'exportData';
  fallback?: React.ReactNode;
}

export const withRoleAccess = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  { action, fallback }: WithRoleAccessProps
) => {
  return (props: P) => {
    // Grant access to all users for direct access
    console.log('Direct access granted for:', action);
    return <WrappedComponent {...props} />;
  };
};

// Convenience wrappers for common role checks
export const withAdminAccess = <P extends object>(WrappedComponent: React.ComponentType<P>) => {
  return (props: P) => {
    // Grant direct access without admin restrictions
    console.log('Direct admin access granted');
    return <WrappedComponent {...props} />;
  };
};

export const withManagerAccess = <P extends object>(WrappedComponent: React.ComponentType<P>) => {
  return (props: P) => {
    // Grant direct access without manager restrictions
    console.log('Direct manager access granted');
    return <WrappedComponent {...props} />;
  };
};