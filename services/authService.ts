import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';

WebBrowser.maybeCompleteAuthSession();

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'manager';
}

export const useGoogleAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || '', // You'll need to set this in your environment variables
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const { id_token } = response.params;
      // Here you would typically send the token to your backend to verify and get user info
      verifyGoogleToken(id_token);
    }
  }, [response]);

  const verifyGoogleToken = async (token: string) => {
    setLoading(true);
    try {
      // In a real app, you would send this token to your backend to verify
      // and get user information from Google
      
      // For demo purposes, we'll simulate getting user info from the token
      // In production, you should verify the token on your backend
      const userInfo = await fetchUserInfoFromToken(token);
      
      // Check if user exists in your system and assign role
      const role = await getUserRole(userInfo.email);
      
      console.log('User authenticated:', userInfo.email);
      
      setUser({
        id: userInfo.id,
        email: userInfo.email,
        name: userInfo.name,
        role: 'manager'
      });
      
      console.log('User session created for:', userInfo.email);
    } catch (error) {
      console.error('Error verifying token:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserInfoFromToken = async (token: string) => {
    // This is a simplified version - in production, you'd decode the JWT token
    // or call Google's userinfo endpoint
    const response = await fetch(
      'https://www.googleapis.com/oauth2/v3/userinfo',
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const userInfo = await response.json();
    return {
      id: userInfo.sub,
      email: userInfo.email,
      name: userInfo.name,
    };
  };

  const getUserRole = async (email: string): Promise<'admin' | 'manager'> => {
    // Simple role assignment - all users get manager access
    console.log('Assigning manager role to:', email);
    return 'manager';
  };

  const signInWithGoogle = async () => {
    try {
      await promptAsync();
    } catch (error) {
      console.error('Error signing in with Google:', error);
    }
  };

  const signOut = () => {
    setUser(null);
  };

  return {
    user,
    loading,
    signInWithGoogle,
    signOut,
    isAuthenticated: !!user,
    hasAdminAccess: user?.role === 'admin',
    userRole: user?.role
  };
};