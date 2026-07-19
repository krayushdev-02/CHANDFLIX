// Premium Multi-Tab User Dashboard for Chandflix.
// Integrates profile editors, device session managers, watch history cleaners, and animated billing checkout modules.

'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  User, Shield, CreditCard, Activity, Plus, Trash2, Edit2, Check, 
  X, AlertTriangle, CheckCircle, Download, Monitor, Smartphone, Tv 
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { localDb } from '@/lib/supabase';
import { MOCK_PLANS, MovieOrShow } from '@/lib/mockData';

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTabParam = searchParams.get('tab') || 'profiles';

  const { 
    user, profiles, activeProfile, subscription, loading, 
    switchProfile, createProfile, updateProfile, deleteProfile, upgradeSubscription 
  } = useAuth();

  // Tab state
  const [activeTab, setActiveTab] = useState(activeTabParam);

  // Profiles management states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [profileName, setProfileName] = useState('');
  const [profileAvatar, setProfileAvatar] = useState('');
  const [profileKidsMode, setProfileKidsMode] = useState(false);
  const [profilePin, setProfilePin] = useState('');

  // Devices states
  const [devices, setDevices] = useState<any[]>([]);

  // History states
  const [watchHistory, setWatchHistory] = useState<any[]>([]);

  // Checkout modal states
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [checkoutStep, setCheckoutStep] = useState<'details' | 'processing' | 'success'>('details');
  const [newInvoice, setNewInvoice] = useState<any>(null);

  // Confetti Canvas Ref
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const avatarsList = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1594744803329-e58b31de215f?q=80&w=150&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=150&auto=format&fit=crop'
  ];

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth');
    }
  }, [user, loading, router]);

  // Hydrate lists when tab shifts
  useEffect(() => {
    if (user) {
      setDevices(localDb.getDevices());
      if (activeProfile) {
        const history = localDb.getWatchHistory(activeProfile.id);
        const movies = localDb.getMovies();
        setWatchHistory(
          history.map(h => ({
            ...h,
            movie: movies.find(m => m.id === h.contentId)
          })).filter(h => h.movie)
        );
      }
    }
  }, [activeTab, activeProfile, user]);

  // Simulated Confetti Explosion
  const triggerConfetti = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#E50914', '#ffffff', '#FFD700', '#4CAF50', '#2196F3'];
    const particles = Array.from({ length: 80 }).map(() => ({
      x: canvas.width / 2,
      y: canvas.height / 2,
      vx: (Math.random() - 0.5) * 20,
      vy: (Math.random() - 0.75) * 15,
      r: Math.random() * 4 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      gravity: 0.2
    }));

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.alpha -= 0.015;
        if (p.alpha > 0) {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          alive = true;
        }
      });
      if (alive) {
        requestAnimationFrame(animate);
      }
    };
    animate();
  };

  const handleEditProfileOpen = (prof: any = null) => {
    setIsEditingProfile(true);
    if (prof) {
      setEditingProfileId(prof.id);
      setProfileName(prof.name);
      setProfileAvatar(prof.avatarUrl);
      setProfileKidsMode(prof.isKidsMode);
      setProfilePin(prof.pinCode || '');
    } else {
      setEditingProfileId(null);
      setProfileName('');
      setProfileAvatar(avatarsList[0]);
      setProfileKidsMode(false);
      setProfilePin('');
    }
  };

  const handleSaveProfile = () => {
    if (profileName.trim()) {
      const pin = profilePin.trim().length === 4 ? profilePin.trim() : null;
      if (editingProfileId) {
        updateProfile(editingProfileId, profileName, profileAvatar, profileKidsMode, pin);
      } else {
        createProfile(profileName, profileAvatar, profileKidsMode, pin);
      }
      setIsEditingProfile(false);
      setEditingProfileId(null);
    }
  };

  const handleDeleteProfile = (id: string) => {
    if (confirm('Are you sure you want to delete this profile? All viewing history will be lost.')) {
      deleteProfile(id);
      setIsEditingProfile(false);
    }
  };

  const handleRevokeDevice = (id: string) => {
    const updated = localDb.removeDevice(id);
    setDevices(updated);
  };

  const handleRemoveHistory = (contentId: string) => {
    if (!activeProfile) return;
    const allHistory = JSON.parse(localStorage.getItem('chandflix_watch_history') || '[]');
    const filtered = allHistory.filter((h: any) => !(h.profileId === activeProfile.id && h.contentId === contentId));
    localStorage.setItem('chandflix_watch_history', JSON.stringify(filtered));
    setWatchHistory(watchHistory.filter(h => h.contentId !== contentId));
  };

  const handleCheckoutOpen = (plan: any) => {
    setSelectedPlan(plan);
    setCheckoutStep('details');
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    setIsCheckoutOpen(true);
  };

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutStep('processing');

    setTimeout(() => {
      upgradeSubscription(selectedPlan.name, selectedPlan.price, 'stripe');
      
      const invoice = {
        invoiceNumber: 'INV-' + Math.floor(Math.random() * 900000 + 100000),
        date: new Date().toLocaleDateString(),
        amount: selectedPlan.price,
        plan: selectedPlan.name,
        tax: Number((selectedPlan.price * 0.18).toFixed(2)) // 18% GST simulation
      };
      
      setNewInvoice(invoice);
      setCheckoutStep('success');
      
      // Trigger confetti celebration
      setTimeout(() => {
        triggerConfetti();
      }, 200);

    }, 2000);
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-20 select-none relative">
      
      {/* Confetti canvas overlay */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-50 w-full h-full" />

      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Side: Navigation Links */}
        <div className="bg-zinc-900/40 border border-white/5 rounded-lg p-4 h-fit space-y-1.5 glass">
          <div className="px-3 py-2 border-b border-white/5 mb-3">
            <h3 className="font-black text-sm uppercase tracking-wider text-gray-300">Dashboard Settings</h3>
            <p className="text-[10px] text-gray-500 truncate">{user.email}</p>
          </div>
          
          {[
            { id: 'profiles', label: 'User Profiles', icon: User },
            { id: 'billing', label: 'Account & Plan', icon: CreditCard },
            { id: 'security', label: 'Security & Devices', icon: Shield },
            { id: 'history', label: 'Viewing Activity', icon: Activity }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded text-sm transition font-medium ${
                  activeTab === tab.id 
                    ? 'bg-brand text-white' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Side: Tab Contents Panel */}
        <div className="lg:col-span-3 bg-zinc-900/20 border border-white/5 p-6 rounded-lg glass space-y-6 min-h-[500px]">
          
          {/* TAB 1: PROFILES MANAGEMENT */}
          {activeTab === 'profiles' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h2 className="text-xl font-bold">Manage Profiles</h2>
                  <p className="text-xs text-gray-400">Add up to 5 profiles for kids, friends or family.</p>
                </div>
                {!isEditingProfile && (
                  <button
                    onClick={() => handleEditProfileOpen()}
                    className="bg-brand hover:bg-brand-hover text-white font-bold px-4 py-1.5 rounded text-xs flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Profile
                  </button>
                )}
              </div>

              {isEditingProfile ? (
                /* Profile Editor Form */
                <div className="bg-zinc-900/60 p-6 rounded-lg border border-white/5 space-y-6 animate-slide-up">
                  <h3 className="text-sm font-black uppercase text-gray-300">
                    {editingProfileId ? 'Edit Profile' : 'Create New Profile'}
                  </h3>

                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Avatar selection */}
                    <div className="space-y-3">
                      <p className="text-xs text-gray-400 font-bold uppercase">Select Avatar</p>
                      <div className="flex items-center gap-3">
                        <img src={profileAvatar} alt="Active Avatar" className="w-16 h-16 rounded object-cover border border-white/20" />
                        <div className="grid grid-cols-5 gap-2">
                          {avatarsList.map((av) => (
                            <button
                              key={av}
                              onClick={() => setProfileAvatar(av)}
                              className={`rounded overflow-hidden border-2 transition ${profileAvatar === av ? 'border-brand' : 'border-transparent'}`}
                            >
                              <img src={av} alt="Avatar Choice" className="w-8 h-8 object-cover" />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Meta options fields */}
                    <div className="flex-1 space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-xs text-gray-400 font-bold uppercase">Profile Name</label>
                        <input
                          type="text"
                          value={profileName}
                          onChange={(e) => setProfileName(e.target.value)}
                          placeholder="e.g. Guest"
                          className="w-full bg-black border border-white/10 px-4 py-2.5 rounded text-sm text-white focus:outline-none focus:border-brand"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs text-gray-400 font-bold uppercase">Profile PIN (Optional 4 digits)</label>
                        <input
                          type="password"
                          maxLength={4}
                          value={profilePin}
                          onChange={(e) => setProfilePin(e.target.value.replace(/\D/g, ''))}
                          placeholder="e.g. 1234"
                          className="w-full bg-black border border-white/10 px-4 py-2.5 rounded text-sm text-white focus:outline-none focus:border-brand tracking-widest"
                        />
                      </div>

                      <div className="flex items-center space-x-3 pt-2">
                        <input
                          type="checkbox"
                          id="kids"
                          checked={profileKidsMode}
                          onChange={(e) => setProfileKidsMode(e.target.checked)}
                          className="rounded border-zinc-800 text-brand focus:ring-brand w-4 h-4 bg-zinc-900"
                        />
                        <label htmlFor="kids" className="text-sm font-semibold cursor-pointer">
                          Activate Kids Mode (Restricts TV-MA / R content)
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/5">
                    <div>
                      {editingProfileId && (
                        <button
                          type="button"
                          onClick={() => handleDeleteProfile(editingProfileId)}
                          className="text-red-400 hover:text-red-300 text-xs font-bold flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete Profile
                        </button>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(false)}
                        className="bg-zinc-800 text-white font-bold px-4 py-2 rounded text-xs hover:bg-zinc-700 transition"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveProfile}
                        className="bg-brand text-white font-bold px-6 py-2 rounded text-xs hover:bg-brand-hover transition flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" /> Save Changes
                      </button>
                    </div>
                  </div>

                </div>
              ) : (
                /* Profile grids list */
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {profiles.map((p) => (
                    <div
                      key={p.id}
                      className={`border border-white/5 bg-zinc-900/40 p-4 rounded-lg text-center space-y-4 hover:border-brand transition relative group ${
                        activeProfile?.id === p.id ? 'ring-2 ring-brand' : ''
                      }`}
                    >
                      <img src={p.avatarUrl} alt={p.name} className="w-16 h-16 rounded object-cover mx-auto border border-white/10" />
                      
                      <div>
                        <p className="font-bold text-sm text-white truncate">{p.name}</p>
                        <p className="text-[10px] text-gray-500 mt-0.5">
                          {p.isKidsMode ? 'Kids Mode Active' : p.pinCode ? 'PIN Locked' : 'Standard'}
                        </p>
                      </div>

                      <div className="flex gap-2 justify-center pt-2">
                        <button
                          onClick={() => switchProfile(p)}
                          className="bg-zinc-800 hover:bg-brand hover:text-white px-3 py-1 rounded text-[10px] font-bold text-gray-200 transition"
                        >
                          Use
                        </button>
                        <button
                          onClick={() => handleEditProfileOpen(p)}
                          className="bg-zinc-800 hover:bg-zinc-700 p-1.5 rounded transition text-gray-400 hover:text-white"
                          title="Edit Settings"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ACCOUNT BILLING & MEMBERSHIP PLANS */}
          {activeTab === 'billing' && (
            <div className="space-y-6">
              <div className="border-b border-white/10 pb-3">
                <h2 className="text-xl font-bold">Billing & Subscriptions</h2>
                <p className="text-xs text-gray-400">View your active package, transaction receipts, and upgrade options.</p>
              </div>

              {/* Active Plan Detail Box */}
              <div className="bg-zinc-900/60 border border-white/10 p-6 rounded-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-6 glass">
                <div className="space-y-1.5">
                  <span className="bg-brand/20 border border-brand/40 text-brand text-[9px] font-black tracking-widest px-2.5 py-0.5 rounded-full">
                    ACTIVE TIER
                  </span>
                  <h3 className="text-2xl font-black text-white">{subscription?.planTier || 'Free'} Plan</h3>
                  <p className="text-xs text-gray-400 leading-normal">
                    {subscription?.planTier === 'Free' 
                      ? 'Ad-supported SD library access. Upgrade to unlock cinematic 4K and full catalogs.'
                      : `Your plan renews automatically on ${new Date(subscription?.endsAt).toLocaleDateString()} for $${subscription?.pricePaid}/month.`
                    }
                  </p>
                </div>
                {subscription?.planTier !== 'Premium Ultra HD' && (
                  <button
                    onClick={() => {
                      const premium = MOCK_PLANS.find(p => p.id === 'plan-premium');
                      if (premium) handleCheckoutOpen(premium);
                    }}
                    className="bg-brand hover:bg-brand-hover text-white font-bold px-6 py-2.5 rounded text-sm transition active:scale-95 cursor-pointer shrink-0"
                  >
                    Upgrade to Premium
                  </button>
                )}
              </div>

              {/* Tiers Pricing Grid Comparison */}
              <div className="space-y-3">
                <h3 className="text-sm font-black uppercase text-gray-400 tracking-wider">Available Packages</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {MOCK_PLANS.filter(p => p.name !== subscription?.planTier).map((plan) => (
                    <div key={plan.id} className="bg-zinc-900/40 border border-white/5 hover:border-brand/35 p-4 rounded-lg flex flex-col justify-between hover:scale-102 transition duration-300">
                      <div>
                        <p className="font-bold text-sm text-white">{plan.name}</p>
                        <p className="text-2xl font-black text-brand mt-1">${plan.price}<span className="text-[10px] text-gray-500">/mo</span></p>
                        <p className="text-[10px] text-gray-400 mt-2">Quality: <span className="text-white font-bold">{plan.quality}</span></p>
                      </div>
                      <button
                        onClick={() => handleCheckoutOpen(plan)}
                        className="w-full bg-zinc-800 hover:bg-brand text-white font-bold py-1.5 rounded mt-4 text-xs transition active:scale-95"
                      >
                        Choose
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SECURITY & DEVICES DESTRUCTION */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <div className="border-b border-white/10 pb-3">
                <h2 className="text-xl font-bold">Active Device Sessions</h2>
                <p className="text-xs text-gray-400">For security reasons, you can revoke access from any browser or TV screen logged in to your account.</p>
              </div>

              <div className="space-y-3">
                {devices.map((dev) => {
                  return (
                    <div
                      key={dev.id}
                      className="bg-zinc-900/60 p-4 rounded-lg border border-white/5 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="bg-zinc-800 p-2.5 rounded-full border border-white/10 text-gray-300">
                          {dev.deviceType === 'desktop' ? <Monitor className="w-5 h-5" /> : dev.deviceType === 'tv' ? <Tv className="w-5 h-5" /> : <Smartphone className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-white">{dev.deviceName}</p>
                          <p className="text-xs text-gray-500">IP Address: {dev.ipAddress} | Last Active: {new Date(dev.lastActive).toLocaleDateString()}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRevokeDevice(dev.id)}
                        className="text-red-400 hover:text-red-300 text-xs font-bold border border-red-500/20 hover:border-red-500/50 bg-red-955/10 px-3 py-1.5 rounded transition active:scale-95"
                      >
                        Revoke Access
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: VIEWING ACTIVITY AND HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-6">
              <div className="border-b border-white/10 pb-3">
                <h2 className="text-xl font-bold">Watch History</h2>
                <p className="text-xs text-gray-400">Review your past streaming sessions for {activeProfile.name}.</p>
              </div>

              {watchHistory.length === 0 ? (
                <div className="text-center py-20 text-gray-500 text-sm">
                  No watching history found for this profile.
                </div>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                  {watchHistory.map((entry) => (
                    <div
                      key={entry.contentId}
                      className="bg-zinc-900/60 p-4 rounded-lg border border-white/5 flex items-center justify-between gap-4 hover:border-white/10 transition"
                    >
                      <div className="flex items-center space-x-4 truncate">
                        <img src={entry.movie.thumbnailUrl} alt={entry.movie.title} className="w-10 h-12 object-cover rounded border border-white/10 shrink-0" />
                        <div className="truncate">
                          <p className="font-bold text-sm text-white truncate">{entry.movie.title}</p>
                          <p className="text-[10px] text-gray-500">
                            {entry.contentType === 'episode' ? 'Episode' : 'Movie'} | Progress: {entry.progressPercentage}% | Watched on {new Date(entry.watchedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => router.push(`/watch/${entry.movie.id}`)}
                          className="bg-brand text-white font-bold px-3 py-1.5 rounded text-[10px] hover:bg-brand-hover transition active:scale-95"
                        >
                          Resume
                        </button>
                        <button
                          onClick={() => handleRemoveHistory(entry.contentId)}
                          className="text-gray-500 hover:text-red-400 p-1.5 transition"
                          title="Remove from history"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

      </div>

      {/* CHECKOUT SIMULATION MODAL */}
      {isCheckoutOpen && selectedPlan && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6 backdrop-blur-sm">
          
          <div className="bg-zinc-900 border border-white/10 rounded-lg p-6 max-w-md w-full shadow-2xl glass animate-scale-up space-y-6 relative max-h-[90vh] overflow-y-auto">
            
            {/* Close button */}
            <button
              onClick={() => setIsCheckoutOpen(false)}
              className="absolute right-4 top-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {checkoutStep === 'details' && (
              /* Phase 1: Card Input fields */
              <form onSubmit={handleProcessPayment} className="space-y-5">
                <div className="space-y-1">
                  <h3 className="text-lg font-black">Subscription Checkout</h3>
                  <p className="text-xs text-gray-400">Unlock {selectedPlan.name} Tier for ${selectedPlan.price}/month.</p>
                </div>

                <div className="border-t border-white/5 pt-4 space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-gray-400 font-bold uppercase">Cardholder Name</label>
                    <input
                      type="text"
                      placeholder="e.g. John Doe"
                      className="w-full bg-black border border-white/10 px-4 py-2.5 rounded text-sm text-white focus:outline-none focus:border-brand"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-gray-400 font-bold uppercase">Card Number</label>
                    <input
                      type="text"
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim())}
                      placeholder="•••• •••• •••• ••••"
                      className="w-full bg-black border border-white/10 px-4 py-2.5 rounded text-sm text-white focus:outline-none focus:border-brand tracking-widest"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs text-gray-400 font-bold uppercase">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '');
                          setCardExpiry(val.length > 2 ? `${val.slice(0, 2)}/${val.slice(2, 4)}` : val);
                        }}
                        placeholder="MM/YY"
                        className="w-full bg-black border border-white/10 px-4 py-2.5 rounded text-sm text-white focus:outline-none focus:border-brand"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-gray-400 font-bold uppercase">CVV Code</label>
                      <input
                        type="password"
                        maxLength={3}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                        placeholder="•••"
                        className="w-full bg-black border border-white/10 px-4 py-2.5 rounded text-sm text-white focus:outline-none focus:border-brand"
                        required
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-brand hover:bg-brand-hover text-white font-bold py-3 rounded text-sm transition duration-300 active:scale-95 cursor-pointer mt-4"
                >
                  Pay & Subscribe Now
                </button>
              </form>
            )}

            {checkoutStep === 'processing' && (
              /* Phase 2: Loading spinner indicator */
              <div className="py-12 text-center space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand mx-auto"></div>
                <div className="space-y-1">
                  <p className="font-bold text-white text-sm">Processing Transaction...</p>
                  <p className="text-[10px] text-gray-500">Contacting billing gateway endpoints securely.</p>
                </div>
              </div>
            )}

            {checkoutStep === 'success' && newInvoice && (
              /* Phase 3: Receipt / Invoice sheet viewable & printable */
              <div className="space-y-5 animate-scale-up">
                <div className="text-center space-y-2">
                  <CheckCircle className="w-12 h-12 text-green-400 mx-auto" />
                  <h3 className="text-xl font-black text-white">Payment Successful!</h3>
                  <p className="text-xs text-gray-400">Welcome to Chandflix {newInvoice.plan}!</p>
                </div>

                {/* Printable Invoice Sheet */}
                <div className="bg-black p-4 rounded border border-white/10 text-xs space-y-3 font-mono">
                  <div className="flex justify-between border-b border-white/10 pb-2">
                    <span className="font-black text-brand text-sm">CHANDFLIX BILLING</span>
                    <span className="text-[10px] text-gray-500">{newInvoice.invoiceNumber}</span>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Subscribed Tier:</span>
                      <span className="text-white font-bold">{newInvoice.plan}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Invoice Date:</span>
                      <span className="text-white">{newInvoice.date}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Billing Period:</span>
                      <span className="text-white">Monthly</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Payment Gateway:</span>
                      <span className="text-white">Stripe Checkout</span>
                    </div>
                  </div>

                  <div className="border-t border-white/5 pt-2 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Subtotal:</span>
                      <span>${(newInvoice.amount - newInvoice.tax).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Tax (18% GST):</span>
                      <span>${newInvoice.tax}</span>
                    </div>
                    <div className="flex justify-between border-t border-white/10 pt-2 font-bold text-white text-sm">
                      <span>Total Amount:</span>
                      <span>${newInvoice.amount}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => {
                      setIsCheckoutOpen(false);
                      setActiveTab('billing');
                    }}
                    className="flex-1 bg-zinc-800 text-white font-bold py-2.5 rounded text-xs hover:bg-zinc-700 transition"
                  >
                    Done
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="flex-1 bg-brand text-white font-bold py-2.5 rounded text-xs hover:bg-brand-hover transition flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Print Receipt
                  </button>
                </div>

              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div></div>}>
      <DashboardContent />
    </Suspense>
  );
}
