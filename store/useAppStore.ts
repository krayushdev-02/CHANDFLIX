// Zustand Store for global client state management
// Manages profiles, search queries, watchlists, billing state, and player settings.

import { create } from 'zustand';
import { localDb } from '@/lib/supabase';

interface AppState {
  activeProfile: any;
  watchlist: string[];
  favorites: string[];
  searchQuery: string;
  isMuted: boolean;
  userLanguage: string;
  
  // Actions
  setActiveProfile: (profile: any) => void;
  loadProfileData: (profileId: string) => void;
  toggleWatchlist: (profileId: string, contentId: string) => void;
  toggleFavorite: (profileId: string, contentId: string) => void;
  setSearchQuery: (query: string) => void;
  setIsMuted: (isMuted: boolean) => void;
  setUserLanguage: (lang: string) => void;
  refreshUserData: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  activeProfile: null,
  watchlist: [],
  favorites: [],
  searchQuery: '',
  isMuted: true, // Netflix defaults to muted
  userLanguage: 'English',

  setActiveProfile: (profile) => {
    localDb.setActiveProfile(profile);
    set({ activeProfile: profile });
    if (profile) {
      get().loadProfileData(profile.id);
    }
  },

  loadProfileData: (profileId) => {
    const list = localDb.getWatchlist(profileId);
    const favs = localDb.getFavorites(profileId);
    set({ watchlist: list, favorites: favs });
  },

  toggleWatchlist: (profileId, contentId) => {
    const updatedList = localDb.toggleWatchlist(profileId, contentId);
    set({ watchlist: updatedList });
  },

  toggleFavorite: (profileId, contentId) => {
    const updatedFavs = localDb.toggleFavorite(profileId, contentId);
    set({ favorites: updatedFavs });
  },

  setSearchQuery: (query) => set({ searchQuery: query }),
  setIsMuted: (muted) => set({ isMuted: muted }),
  setUserLanguage: (lang) => set({ userLanguage: lang }),
  
  refreshUserData: () => {
    const active = localDb.getActiveProfile();
    set({ activeProfile: active });
    if (active) {
      get().loadProfileData(active.id);
    }
  }
}));
