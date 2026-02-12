import React from 'react';
import { StyleSheet } from 'react-native';
import AuthScreen from '../screens/auth/AuthScreen';
import { useAuth } from '@/components/auth/AuthProvider';
import { Stack } from 'expo-router';

export default function AppRoot() {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated || !user) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <AuthScreen />
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      {/* If authenticated, render the main app */}
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
});
