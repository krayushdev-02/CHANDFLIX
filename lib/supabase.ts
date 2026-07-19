// Supabase Client with High-Fidelity LocalStorage Fallback for zero-config preview.
// Supports profiles, movies, tv shows, watchlists, history, reviews, billing, and auth.

import { MOCK_MOVIES_AND_SHOWS, MOCK_PLANS, MovieOrShow, Review } from './mockData';

// Storage Keys
const KEYS = {
  USERS: 'chandflix_users',
  CURRENT_USER: 'chandflix_current_user',
  PROFILES: 'chandflix_profiles',
  ACTIVE_PROFILE: 'chandflix_active_profile',
  MOVIES: 'chandflix_movies',
  WATCHLIST: 'chandflix_watchlist',
  FAVORITES: 'chandflix_favorites',
  WATCH_HISTORY: 'chandflix_watch_history',
  SUBSCRIPTIONS: 'chandflix_subscriptions',
  DEVICES: 'chandflix_devices',
  REVIEWS: 'chandflix_reviews'
};

// Initialize Storage if empty
const isServer = typeof window === 'undefined';

function getStorageItem<T>(key: string, defaultValue: T): T {
  if (isServer) return defaultValue;
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(defaultValue));
    return defaultValue;
  }
  try {
    return JSON.parse(data) as T;
  } catch {
    return defaultValue;
  }
}

function setStorageItem<T>(key: string, value: T) {
  if (!isServer) {
    localStorage.setItem(key, JSON.stringify(value));
  }
}

// Initial Data Population
if (!isServer) {
  getStorageItem<MovieOrShow[]>(KEYS.MOVIES, MOCK_MOVIES_AND_SHOWS);
  
  // Seed default profiles if empty
  const defaultProfiles = [
    { id: 'p-1', name: 'Adult Profile', avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop', isKidsMode: false, pinCode: null },
    { id: 'p-2', name: 'Kids Zone', avatarUrl: 'https://images.unsplash.com/photo-1594744803329-e58b31de215f?q=80&w=150&auto=format&fit=crop', isKidsMode: true, pinCode: null }
  ];
  getStorageItem(KEYS.PROFILES, defaultProfiles);

  // Seed default devices if empty
  const defaultDevices = [
    { id: 'd-1', deviceName: 'Chrome Browser (Windows 11)', deviceType: 'desktop', ipAddress: '192.168.1.101', lastActive: new Date().toISOString(), sessionToken: 'sess-1' }
  ];
  getStorageItem(KEYS.DEVICES, defaultDevices);
}

// Database Layer Implementation
export const localDb = {
  getMovies: (): MovieOrShow[] => getStorageItem<MovieOrShow[]>(KEYS.MOVIES, MOCK_MOVIES_AND_SHOWS),
  
  getMovieById: (id: string): MovieOrShow | undefined => {
    return localDb.getMovies().find(m => m.id === id);
  },

  getProfiles: () => getStorageItem<any[]>(KEYS.PROFILES, []),
  
  saveProfile: (profile: { id?: string; name: string; avatarUrl: string; isKidsMode: boolean; pinCode: string | null }) => {
    const profiles = localDb.getProfiles();
    if (profile.id) {
      const idx = profiles.findIndex((p: any) => p.id === profile.id);
      if (idx !== -1) {
        profiles[idx] = { ...profiles[idx], ...profile };
      }
    } else {
      const newProf = { ...profile, id: `p-${Date.now()}` };
      profiles.push(newProf);
      // Set active if it is the first one
      if (profiles.length === 1) {
        localDb.setActiveProfile(newProf);
      }
    }
    setStorageItem(KEYS.PROFILES, profiles);
    return profiles;
  },

  deleteProfile: (id: string) => {
    const profiles = localDb.getProfiles().filter((p: any) => p.id !== id);
    setStorageItem(KEYS.PROFILES, profiles);
    return profiles;
  },

  getActiveProfile: () => {
    const profiles = localDb.getProfiles();
    const active = getStorageItem<any>(KEYS.ACTIVE_PROFILE, null);
    if (!active && profiles.length > 0) {
      localDb.setActiveProfile(profiles[0]);
      return profiles[0];
    }
    return active;
  },

  setActiveProfile: (profile: any) => {
    setStorageItem(KEYS.ACTIVE_PROFILE, profile);
  },

  getWatchlist: (profileId: string): string[] => {
    const allLists = getStorageItem<Record<string, string[]>>(KEYS.WATCHLIST, {});
    return allLists[profileId] || [];
  },

  toggleWatchlist: (profileId: string, contentId: string) => {
    const allLists = getStorageItem<Record<string, string[]>>(KEYS.WATCHLIST, {});
    const list = allLists[profileId] || [];
    const idx = list.indexOf(contentId);
    if (idx !== -1) {
      list.splice(idx, 1);
    } else {
      list.push(contentId);
    }
    allLists[profileId] = list;
    setStorageItem(KEYS.WATCHLIST, allLists);
    return list;
  },

  getFavorites: (profileId: string): string[] => {
    const allFavs = getStorageItem<Record<string, string[]>>(KEYS.FAVORITES, {});
    return allFavs[profileId] || [];
  },

  toggleFavorite: (profileId: string, contentId: string) => {
    const allFavs = getStorageItem<Record<string, string[]>>(KEYS.FAVORITES, {});
    const list = allFavs[profileId] || [];
    const idx = list.indexOf(contentId);
    if (idx !== -1) {
      list.splice(idx, 1);
    } else {
      list.push(contentId);
    }
    allFavs[profileId] = list;
    setStorageItem(KEYS.FAVORITES, allFavs);
    return list;
  },

  getWatchHistory: (profileId: string): any[] => {
    const allHistory = getStorageItem<any[]>(KEYS.WATCH_HISTORY, []);
    return allHistory.filter(h => h.profileId === profileId);
  },

  updateWatchHistory: (profileId: string, contentId: string, contentType: 'movie' | 'episode', seconds: number, duration: number) => {
    const allHistory = getStorageItem<any[]>(KEYS.WATCH_HISTORY, []);
    const progress = duration > 0 ? Math.round((seconds / duration) * 100) : 0;
    const completed = progress > 90;
    
    const idx = allHistory.findIndex(h => h.profileId === profileId && h.contentId === contentId);
    const historyEntry = {
      profileId,
      contentId,
      contentType,
      resumeTimeSeconds: seconds,
      durationSeconds: duration,
      progressPercentage: progress,
      completed,
      watchedAt: new Date().toISOString()
    };

    if (idx !== -1) {
      allHistory[idx] = { ...allHistory[idx], ...historyEntry };
    } else {
      allHistory.push(historyEntry);
    }
    setStorageItem(KEYS.WATCH_HISTORY, allHistory);
    return historyEntry;
  },

  getSubscription: (userId: string): any => {
    const allSubs = getStorageItem<Record<string, any>>(KEYS.SUBSCRIPTIONS, {});
    // Return standard active subscription or default to Free tier
    if (!allSubs[userId]) {
      const defaultSub = {
        userId,
        planTier: 'Free',
        status: 'Active',
        pricePaid: 0.00,
        currency: 'USD',
        billingPeriod: 'monthly',
        startsAt: new Date().toISOString(),
        endsAt: null,
        autoRenew: true,
        invoiceNumber: 'INV-' + Math.floor(Math.random() * 900000 + 100000)
      };
      allSubs[userId] = defaultSub;
      setStorageItem(KEYS.SUBSCRIPTIONS, allSubs);
    }
    return allSubs[userId];
  },

  updateSubscription: (userId: string, planTier: string, pricePaid: number, paymentGateway: string) => {
    const allSubs = getStorageItem<Record<string, any>>(KEYS.SUBSCRIPTIONS, {});
    const now = new Date();
    const ends = new Date();
    ends.setMonth(now.getMonth() + 1);

    const updatedSub = {
      userId,
      planTier,
      status: 'Active',
      pricePaid,
      currency: 'USD',
      billingPeriod: 'monthly',
      startsAt: now.toISOString(),
      endsAt: ends.toISOString(),
      autoRenew: true,
      paymentGateway,
      invoiceNumber: 'INV-' + Math.floor(Math.random() * 900000 + 100000)
    };
    
    allSubs[userId] = updatedSub;
    setStorageItem(KEYS.SUBSCRIPTIONS, allSubs);
    return updatedSub;
  },

  getDevices: () => getStorageItem<any[]>(KEYS.DEVICES, []),
  
  addDevice: (deviceName: string, deviceType: string, ip: string) => {
    const devices = localDb.getDevices();
    const token = 'sess-' + Math.random().toString(36).substr(2, 9);
    const newDevice = {
      id: `d-${Date.now()}`,
      deviceName,
      deviceType,
      ipAddress: ip,
      lastActive: new Date().toISOString(),
      sessionToken: token
    };
    devices.push(newDevice);
    setStorageItem(KEYS.DEVICES, devices);
    return newDevice;
  },

  removeDevice: (id: string) => {
    const devices = localDb.getDevices().filter(d => d.id !== id);
    setStorageItem(KEYS.DEVICES, devices);
    return devices;
  },

  addReview: (contentId: string, profileName: string, avatarUrl: string, rating: number, comment: string) => {
    const movies = localDb.getMovies();
    const idx = movies.findIndex(m => m.id === contentId);
    if (idx !== -1) {
      const newReview: Review = {
        id: `r-${Date.now()}`,
        profileName,
        avatarUrl,
        rating,
        comment,
        date: new Date().toISOString().split('T')[0]
      };
      
      const updatedReviews = [newReview, ...(movies[idx].reviews || [])];
      
      // Calculate new average rating
      const sum = updatedReviews.reduce((acc, curr) => acc + curr.rating, 0);
      const avg = Number((sum / updatedReviews.length).toFixed(1));
      
      movies[idx] = {
        ...movies[idx],
        reviews: updatedReviews,
        imdbRating: avg // update simulated rating
      };
      
      setStorageItem(KEYS.MOVIES, movies);
      return movies[idx];
    }
    return null;
  },

  addMovie: (movie: Partial<MovieOrShow>) => {
    const movies = localDb.getMovies();
    const newMovie: MovieOrShow = {
      id: movie.id || `m-${Date.now()}`,
      title: movie.title || 'Untitled',
      description: movie.description || '',
      longDescription: movie.longDescription || movie.description || '',
      thumbnailUrl: movie.thumbnailUrl || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=600&auto=format&fit=crop',
      backdropUrl: movie.backdropUrl || movie.thumbnailUrl || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1200&auto=format&fit=crop',
      videoUrl: movie.videoUrl || 'https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c0227e339d20d95556c073ecf50b3e5e&profile_id=139&oauth2_token_id=57447761',
      trailerUrl: movie.trailerUrl || movie.videoUrl || 'https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c0227e339d20d95556c073ecf50b3e5e&profile_id=139&oauth2_token_id=57447761',
      duration: movie.duration || '2h 00m',
      releaseYear: movie.releaseYear || new Date().getFullYear(),
      imdbRating: movie.imdbRating || 7.0,
      ageRating: movie.ageRating || 'PG-13',
      language: movie.language || 'English',
      country: movie.country || 'USA',
      category: movie.category || 'movie',
      genres: movie.genres || ['Action'],
      tags: movie.tags || [],
      isPremium: movie.isPremium ?? false,
      isTrending: movie.isTrending ?? false,
      cast: movie.cast || [],
      reviews: movie.reviews || [],
      episodes: movie.episodes,
      matchPercentage: movie.matchPercentage || Math.floor(Math.random() * 20 + 80)
    };

    movies.push(newMovie);
    setStorageItem(KEYS.MOVIES, movies);
    return newMovie;
  },

  updateMovie: (id: string, updatedFields: Partial<MovieOrShow>) => {
    const movies = localDb.getMovies();
    const idx = movies.findIndex(m => m.id === id);
    if (idx !== -1) {
      movies[idx] = { ...movies[idx], ...updatedFields };
      setStorageItem(KEYS.MOVIES, movies);
      return movies[idx];
    }
    return null;
  },

  deleteMovie: (id: string) => {
    const movies = localDb.getMovies().filter(m => m.id !== id);
    setStorageItem(KEYS.MOVIES, movies);
    return movies;
  }
};

// Supabase Authentication Mock
export const authService = {
  getCurrentUser: () => {
    if (isServer) return null;
    return getStorageItem<any>(KEYS.CURRENT_USER, null);
  },
  
  signIn: (email: string) => {
    if (isServer) return null;
    const user = {
      id: `u-${Date.now()}`,
      email,
      role: email.includes('admin') ? 'admin' : 'user',
      createdAt: new Date().toISOString()
    };
    setStorageItem(KEYS.CURRENT_USER, user);
    
    // Add this device session
    localDb.addDevice('Chrome Browser (Windows 11)', 'desktop', '192.168.1.101');
    
    return user;
  },

  signOut: () => {
    if (isServer) return;
    localStorage.removeItem(KEYS.CURRENT_USER);
    localStorage.removeItem(KEYS.ACTIVE_PROFILE);
  }
};
