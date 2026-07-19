// Authentication Hook & Context Provider for Chandflix
// Exposes currentUser, user profiles list, subscription details, and auth operations.

'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService, localDb } from '@/lib/supabase';
import { useAppStore } from '@/store/useAppStore';

interface AuthContextType {
  user: any;
  profiles: any[];
  activeProfile: any;
  subscription: any;
  loading: boolean;
  login: (email: string) => void;
  logout: () => void;
  createProfile: (name: string, avatarUrl: string, isKidsMode: boolean, pinCode: string | null) => void;
  updateProfile: (id: string, name: string, avatarUrl: string, isKidsMode: boolean, pinCode: string | null) => void;
  deleteProfile: (id: string) => void;
  switchProfile: (profile: any) => void;
  upgradeSubscription: (planTier: string, pricePaid: number, paymentGateway: string) => void;
  refreshSession: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [activeProfile, setActiveProfile] = useState<any>(null);
  const [subscription, setSubscription] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const refreshUserData = useAppStore((state) => state.refreshUserData);

  const loadAllData = () => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
    if (currentUser) {
      const allProfiles = localDb.getProfiles();
      const currentActive = localDb.getActiveProfile();
      const sub = localDb.getSubscription(currentUser.id);
      
      setProfiles(allProfiles);
      setActiveProfile(currentActive);
      setSubscription(sub);
      
      // Update zustand store
      refreshUserData();
    } else {
      setProfiles([]);
      setActiveProfile(null);
      setSubscription(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const login = (email: string) => {
    setLoading(true);
    const loggedUser = authService.signIn(email);
    setUser(loggedUser);
    loadAllData();
  };

  const logout = () => {
    setLoading(true);
    authService.signOut();
    setUser(null);
    setProfiles([]);
    setActiveProfile(null);
    setSubscription(null);
    setLoading(false);
    
    // Reset Zustand active profile
    useAppStore.setState({ activeProfile: null, watchlist: [], favorites: [] });
  };

  const createProfile = (name: string, avatarUrl: string, isKidsMode: boolean, pinCode: string | null) => {
    localDb.saveProfile({ name, avatarUrl, isKidsMode, pinCode });
    loadAllData();
  };

  const updateProfile = (id: string, name: string, avatarUrl: string, isKidsMode: boolean, pinCode: string | null) => {
    localDb.saveProfile({ id, name, avatarUrl, isKidsMode, pinCode });
    loadAllData();
  };

  const deleteProfile = (id: string) => {
    localDb.deleteProfile(id);
    loadAllData();
  };

  const switchProfile = (profile: any) => {
    localDb.setActiveProfile(profile);
    setActiveProfile(profile);
    useAppStore.getState().setActiveProfile(profile);
  };

  const upgradeSubscription = (planTier: string, pricePaid: number, paymentGateway: string) => {
    if (!user) return;
    const sub = localDb.updateSubscription(user.id, planTier, pricePaid, paymentGateway);
    setSubscription(sub);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profiles,
        activeProfile,
        subscription,
        loading,
        login,
        logout,
        createProfile,
        updateProfile,
        deleteProfile,
        switchProfile,
        upgradeSubscription,
        refreshSession: loadAllData
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
