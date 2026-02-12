import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAuth } from './AuthProvider';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'manager';
  fallback?: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole = 'manager',
  fallback = (
    <View style={styles.container}>
      <Text style={styles.text}>Access Denied</Text>
      <Text style={styles.subtext}>You don't have permission to view this content</Text>
    </View>
  ),
}) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Loading...</Text>
      </View>
    );
  }

  if (!isAuthenticated) {
    return fallback;
  }

  // Check if user has required role
  if (requiredRole === 'admin' && user?.role !== 'admin') {
    return fallback;
  }

  return <>{children}</>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  text: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});

export default ProtectedRoute;