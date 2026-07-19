// Premium Glassmorphic Navbar for Chandflix
// Handles scroll transparency, profile switching, real-time search routing, and notifications.

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, Bell, User, LogOut, Shield, Settings, Play, Info } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useAppStore } from '@/store/useAppStore';

export default function Navbar() {
  const { user, profiles, activeProfile, switchProfile, logout } = useAuth();
  const { searchQuery, setSearchQuery, isMuted, setIsMuted } = useAppStore();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const typeFilter = searchParams.get('type');
  const filterFilter = searchParams.get('filter');
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Notifications List
  const notifications = [
    { id: '1', title: 'New Season Released', body: 'Season 1 of Shadow Chronicles is now streaming.', time: '2 hours ago' },
    { id: '2', title: 'Recommendation Alert', body: 'Based on your love for sci-fi: check out Neon Cyberpunk 2099.', time: '1 day ago' },
    { id: '3', title: 'Plan Status', body: 'Upgrade to Premium for Dolby Atmos and 4K streaming.', time: '2 days ago' }
  ];

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (value && pathname !== '/search') {
      router.push('/search');
    }
  };

  const handleProfileSwitch = (profile: any) => {
    switchProfile(profile);
    setShowProfileMenu(false);
    router.push('/browse');
  };

  // Do not show full navbar if not logged in
  if (!user) {
    return (
      <header className="fixed top-0 left-0 w-full z-50 transition-all duration-500 bg-gradient-to-b from-black/80 to-transparent">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="text-brand font-black text-3xl tracking-tighter hover:scale-105 transition duration-300">
            CHANDFLIX
          </Link>
          <Link href="/auth" className="bg-brand text-white text-sm font-semibold px-5 py-2 rounded-md hover:bg-brand-hover transition duration-300 shadow-md">
            Sign In
          </Link>
        </div>
      </header>
    );
  }

  return (
    <header className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
      isScrolled ? 'bg-dark-bg/95 backdrop-blur-md border-b border-white/5 shadow-lg' : 'bg-gradient-to-b from-black/80 via-black/40 to-transparent'
    }`}>
      <div className="mx-auto px-4 md:px-12 h-16 flex items-center justify-between">
        
        {/* Left Side: Logo & Links */}
        <div className="flex items-center space-x-8">
          <Link href="/browse" className="text-brand font-black text-2xl tracking-tighter hover:scale-105 transition duration-300">
            CHANDFLIX
          </Link>
          
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            <Link href="/browse" className={`hover:text-white transition ${pathname === '/browse' && !typeFilter && !filterFilter ? 'text-white font-semibold' : 'text-gray-400'}`}>
              Home
            </Link>
            <Link href="/browse?type=tv" className={`hover:text-white transition ${pathname === '/browse' && typeFilter === 'tv' ? 'text-white font-semibold' : 'text-gray-400'}`}>
              TV Shows
            </Link>
            <Link href="/browse?type=movie" className={`hover:text-white transition ${pathname === '/browse' && typeFilter === 'movie' ? 'text-white font-semibold' : 'text-gray-400'}`}>
              Movies
            </Link>
            <Link href="/browse?filter=new" className={`hover:text-white transition ${pathname === '/browse' && filterFilter === 'new' ? 'text-white font-semibold' : 'text-gray-400'}`}>
              New & Popular
            </Link>
            <Link href="/browse?filter=mylist" className={`hover:text-white transition ${pathname === '/browse' && filterFilter === 'mylist' ? 'text-white font-semibold' : 'text-gray-400'}`}>
              My List
            </Link>
            {user?.role === 'admin' && (
              <Link href="/admin" className="text-brand flex items-center gap-1 hover:text-brand-hover transition font-semibold">
                <Shield className="w-4 h-4" /> Admin CMS
              </Link>
            )}
          </nav>
        </div>

        {/* Right Side: Search, Profile, Settings */}
        <div className="flex items-center space-x-6">
          
          {/* Expanding Search Bar */}
          <div className="relative flex items-center">
            <button 
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="text-gray-300 hover:text-white focus:outline-none transition"
              aria-label="Search"
            >
              <Search className="w-5 h-5 cursor-pointer" />
            </button>
            <input
              type="text"
              placeholder="Titles, people, genres..."
              value={searchQuery}
              onChange={handleSearchChange}
              className={`transition-all duration-300 ease-out bg-black/60 border border-white/20 px-3 py-1 pl-8 rounded text-sm text-white focus:outline-none focus:border-brand absolute right-0 origin-right ${
                isSearchOpen ? 'w-48 md:w-64 opacity-100 scale-x-100' : 'w-0 opacity-0 scale-x-0'
              }`}
              style={{ top: '-10px' }}
            />
            {isSearchOpen && (
              <Search className="w-4 h-4 text-gray-400 absolute right-40 md:right-56 pointer-events-none" style={{ top: '-6px' }} />
            )}
          </div>

          {/* Mute/Unmute Quick Toggle */}
          <button 
            onClick={() => setIsMuted(!isMuted)}
            className="text-gray-300 hover:text-white hidden sm:block transition text-xs font-semibold uppercase tracking-wider"
          >
            {isMuted ? 'Muted' : 'Sound On'}
          </button>

          {/* Notification Menu */}
          <div className="relative">
            <button 
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowProfileMenu(false);
              }}
              className="text-gray-300 hover:text-white focus:outline-none relative transition"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 bg-brand text-[10px] text-white rounded-full w-4 h-4 flex items-center justify-center font-bold">
                {notifications.length}
              </span>
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-3 w-80 glass rounded-lg shadow-xl py-2 z-50 text-sm animate-scale-up">
                <div className="px-4 py-2 border-b border-white/10 font-bold text-white flex justify-between items-center">
                  <span>Notifications</span>
                  <span className="text-[10px] text-brand uppercase">New alerts</span>
                </div>
                <div className="max-h-60 overflow-y-auto">
                  {notifications.map((n) => (
                    <div key={n.id} className="px-4 py-3 hover:bg-white/5 border-b border-white/5 last:border-0 cursor-pointer">
                      <p className="font-semibold text-white text-xs">{n.title}</p>
                      <p className="text-gray-400 text-xs mt-0.5">{n.body}</p>
                      <span className="text-[9px] text-gray-500 mt-1 block">{n.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Profile Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
                setShowNotifications(false);
              }}
              className="flex items-center space-x-2 focus:outline-none group"
            >
              <img
                src={activeProfile?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop'}
                alt="Profile Avatar"
                className="w-8 h-8 rounded object-cover border border-white/10 group-hover:border-white transition"
              />
              <span className="text-xs text-gray-300 group-hover:text-white transition hidden sm:inline">
                {activeProfile?.name || 'User'}
              </span>
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-3 w-56 glass rounded-lg shadow-xl py-2 z-50 text-sm animate-scale-up">
                {/* Profiles Switching section */}
                <div className="px-3 py-1 text-xs text-gray-400 border-b border-white/10 font-semibold uppercase mb-1">
                  Switch Profiles
                </div>
                
                {profiles.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handleProfileSwitch(p)}
                    className="w-full text-left px-4 py-2 hover:bg-white/5 flex items-center space-x-3 text-gray-200 hover:text-white transition"
                  >
                    <img
                      src={p.avatarUrl}
                      alt={p.name}
                      className={`w-6 h-6 rounded object-cover ${p.id === activeProfile?.id ? 'ring-2 ring-brand' : ''}`}
                    />
                    <span className="truncate">{p.name} {p.isKidsMode && <span className="text-[9px] bg-brand text-white px-1.5 py-0.25 rounded font-black ml-1">KIDS</span>}</span>
                  </button>
                ))}

                <div className="border-t border-white/10 my-2"></div>

                <Link
                  href="/dashboard"
                  onClick={() => setShowProfileMenu(false)}
                  className="px-4 py-2 hover:bg-white/5 flex items-center space-x-3 text-gray-300 hover:text-white transition"
                >
                  <Settings className="w-4 h-4 text-gray-400" />
                  <span>Manage Profiles</span>
                </Link>

                <Link
                  href="/dashboard?tab=account"
                  onClick={() => setShowProfileMenu(false)}
                  className="px-4 py-2 hover:bg-white/5 flex items-center space-x-3 text-gray-300 hover:text-white transition"
                >
                  <User className="w-4 h-4 text-gray-400" />
                  <span>Account Details</span>
                </Link>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout();
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-white/5 flex items-center space-x-3 text-red-400 hover:text-red-300 transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
}
