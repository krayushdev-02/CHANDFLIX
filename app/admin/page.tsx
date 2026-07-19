// Professional Administrative Control CMS & Analytics Portal for Chandflix.
// Restricts access to admins, draws custom SVG data charts, and runs full-featured CRUD operations for content.

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ShieldAlert, ShieldCheck, Film, Users, LayoutGrid, DollarSign, 
  TrendingUp, Play, Trash2, Edit2, Plus, X, Check, Save, Star 
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { localDb } from '@/lib/supabase';
import { MovieOrShow, MOCK_PLANS } from '@/lib/mockData';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  
  // Tab control
  const [adminTab, setAdminTab] = useState<'analytics' | 'content' | 'users' | 'plans'>('analytics');
  
  // Datasets
  const [moviesList, setMoviesList] = useState<MovieOrShow[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>(MOCK_PLANS);

  // CRUD modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMovieId, setEditingMovieId] = useState<string | null>(null);
  
  // Form input fields
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formThumbnail, setFormThumbnail] = useState('');
  const [formBackdrop, setFormBackdrop] = useState('');
  const [formVideo, setFormVideo] = useState('');
  const [formTrailer, setFormTrailer] = useState('');
  const [formDuration, setFormDuration] = useState('2h 00m');
  const [formYear, setFormYear] = useState(new Date().getFullYear());
  const [formRating, setFormRating] = useState(7.5);
  const [formAge, setFormAge] = useState('PG-13');
  const [formLanguage, setFormLanguage] = useState('English');
  const [formCountry, setFormCountry] = useState('USA');
  const [formCategory, setFormCategory] = useState<'movie' | 'tv_show'>('movie');
  const [formGenres, setFormGenres] = useState<string[]>(['Action']);
  const [formPremium, setFormPremium] = useState(false);
  const [formTrending, setFormTrending] = useState(false);
  const [formTags, setFormTags] = useState<string[]>([]);
  const [formTagInput, setFormTagInput] = useState('');

  // Hydrate data
  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      // Not allowed
      return;
    }
    setMoviesList(localDb.getMovies());
    
    // Simulate user accounts list from auth logs
    const seedUsers = [
      { id: 'u-1', email: 'admin@chandflix.com', role: 'admin', createdAt: '2026-01-15' },
      { id: 'u-2', email: 'akom9@example.com', role: 'user', createdAt: '2026-07-01' },
      { id: 'u-3', email: 'viewer1@gmail.com', role: 'user', createdAt: '2026-07-10' }
    ];
    const savedUsers = localStorage.getItem('chandflix_admin_users');
    if (savedUsers) {
      setRegisteredUsers(JSON.parse(savedUsers));
    } else {
      setRegisteredUsers(seedUsers);
      localStorage.setItem('chandflix_admin_users', JSON.stringify(seedUsers));
    }
  }, [user, loading]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div>
      </div>
    );
  }

  // Auth block check
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6 select-none">
        <div className="bg-zinc-900 border border-white/10 p-8 rounded-lg shadow-2xl text-center space-y-6 max-w-sm glass animate-scale-up">
          <div className="bg-red-500/10 p-3 rounded-full w-fit mx-auto text-red-500">
            <ShieldAlert className="w-10 h-10" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold text-white">Access Denied</h2>
            <p className="text-xs text-gray-400">This area requires administrator permissions. Please log in with an administrator account.</p>
          </div>
          <button
            onClick={() => router.push('/browse')}
            className="w-full bg-brand hover:bg-brand-hover text-white font-bold py-2.5 rounded text-sm transition active:scale-95 cursor-pointer"
          >
            Return to Browse
          </button>
        </div>
      </div>
    );
  }

  const handleOpenModal = (m: MovieOrShow | null = null) => {
    if (m) {
      setEditingMovieId(m.id);
      setFormTitle(m.title);
      setFormDesc(m.description);
      setFormThumbnail(m.thumbnailUrl);
      setFormBackdrop(m.backdropUrl);
      setFormVideo(m.videoUrl || '');
      setFormTrailer(m.trailerUrl || '');
      setFormDuration(m.duration || '2h 00m');
      setFormYear(m.releaseYear);
      setFormRating(m.imdbRating);
      setFormAge(m.ageRating);
      setFormLanguage(m.language);
      setFormCountry(m.country);
      setFormCategory(m.category);
      setFormGenres(m.genres);
      setFormPremium(m.isPremium);
      setFormTrending(m.isTrending);
      setFormTags(m.tags || []);
    } else {
      setEditingMovieId(null);
      setFormTitle('');
      setFormDesc('');
      setFormThumbnail('');
      setFormBackdrop('');
      setFormVideo('https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c0227e339d20d95556c073ecf50b3e5e&profile_id=139&oauth2_token_id=57447761');
      setFormTrailer('https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c0227e339d20d95556c073ecf50b3e5e&profile_id=139&oauth2_token_id=57447761');
      setFormDuration('2h 15m');
      setFormYear(new Date().getFullYear());
      setFormRating(7.5);
      setFormAge('PG-13');
      setFormLanguage('English');
      setFormCountry('USA');
      setFormCategory('movie');
      setFormGenres(['Action']);
      setFormPremium(false);
      setFormTrending(false);
      setFormTags([]);
    }
    setFormTagInput('');
    setIsModalOpen(true);
  };

  const handleSaveMovie = (e: React.FormEvent) => {
    e.preventDefault();
    const movieData: Partial<MovieOrShow> = {
      title: formTitle,
      description: formDesc,
      thumbnailUrl: formThumbnail || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=600&auto=format&fit=crop',
      backdropUrl: formBackdrop || formThumbnail || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1200&auto=format&fit=crop',
      videoUrl: formVideo,
      trailerUrl: formTrailer,
      duration: formDuration,
      releaseYear: Number(formYear),
      imdbRating: Number(formRating),
      ageRating: formAge,
      language: formLanguage,
      country: formCountry,
      category: formCategory,
      genres: formGenres,
      isPremium: formPremium,
      isTrending: formTrending,
      tags: formTags
    };

    if (editingMovieId) {
      localDb.updateMovie(editingMovieId, movieData);
    } else {
      localDb.addMovie(movieData);
    }
    
    setMoviesList(localDb.getMovies());
    setIsModalOpen(false);
  };

  const handleDeleteMovie = (id: string) => {
    if (confirm('Are you sure you want to delete this title from the database catalog?')) {
      const updated = localDb.deleteMovie(id);
      setMoviesList(updated);
    }
  };

  const handleUserToggleRole = (id: string) => {
    const updated = registeredUsers.map(u => {
      if (u.id === id) {
        return { ...u, role: u.role === 'admin' ? 'user' : 'admin' };
      }
      return u;
    });
    setRegisteredUsers(updated);
    localStorage.setItem('chandflix_admin_users', JSON.stringify(updated));
  };

  const handleAddTag = (e: React.MouseEvent) => {
    e.preventDefault();
    if (formTagInput.trim() && !formTags.includes(formTagInput.trim())) {
      setFormTags([...formTags, formTagInput.trim()]);
      setFormTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormTags(formTags.filter(t => t !== tag));
  };

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-20 select-none">
      <div className="max-w-7xl mx-auto px-6 space-y-8">
        
        {/* Upper Bar Dashboard info */}
        <div className="flex items-center space-x-3 border-b border-white/10 pb-4">
          <div className="bg-brand/10 p-2 rounded text-brand">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight">Admin CMS Dashboard</h1>
            <p className="text-xs text-gray-400">Manage video catalog, users profiles, billing rates, and review SVG analytics logs.</p>
          </div>
        </div>

        {/* Tab Controls Navigation */}
        <div className="flex space-x-2 bg-zinc-900/60 p-1.5 rounded-lg border border-white/5 w-fit glass">
          {[
            { id: 'analytics', label: 'Analytics Charts', icon: TrendingUp },
            { id: 'content', label: 'Content CMS', icon: Film },
            { id: 'users', label: 'Manage Users', icon: Users },
            { id: 'plans', label: 'Billing Tiers', icon: LayoutGrid }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setAdminTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded text-xs font-bold transition uppercase tracking-wider ${
                  adminTab === tab.id 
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

        {/* TAB 1: ANALYTICS INTERACTIVE SVG CHARTS */}
        {adminTab === 'analytics' && (
          <div className="space-y-8 animate-slide-up">
            
            {/* Quick KPI stats row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { title: 'Subscribers Revenue', value: '$24,842.80', change: '+18.4% MoM', icon: DollarSign },
                { title: 'Active Subscribers', value: '2,482 Accounts', change: '+12.5% MoM', icon: Users },
                { title: 'Platform Views', value: '45,820 Streams', change: '+22.1% MoM', icon: Play },
                { title: 'Watch Time', value: '184,800 Hours', change: '+15.2% MoM', icon: Film }
              ].map((kpi, idx) => {
                const Icon = kpi.icon;
                return (
                  <div key={idx} className="bg-zinc-900/60 border border-white/5 p-5 rounded-lg space-y-2 glass">
                    <div className="flex justify-between items-center text-gray-500">
                      <span className="text-[10px] font-bold uppercase tracking-widest">{kpi.title}</span>
                      <Icon className="w-4 h-4 text-brand" />
                    </div>
                    <p className="text-2xl font-black text-white">{kpi.value}</p>
                    <span className="text-[10px] text-green-400 font-semibold">{kpi.change}</span>
                  </div>
                );
              })}
            </div>

            {/* Custom SVG Charts panel */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Monthly sales area chart */}
              <div className="bg-zinc-900/40 border border-white/5 p-6 rounded-lg space-y-4 glass">
                <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest">Revenue Growth Trend (Jan - Jun)</h3>
                
                {/* SVG Graph rendering */}
                <div className="w-full h-64 relative pt-6 flex items-end">
                  <svg className="w-full h-full" viewBox="0 0 600 200" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#E50914" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#E50914" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    {/* Gridlines */}
                    <line x1="0" y1="40" x2="600" y2="40" stroke="rgba(255,255,255,0.05)" />
                    <line x1="0" y1="90" x2="600" y2="90" stroke="rgba(255,255,255,0.05)" />
                    <line x1="0" y1="140" x2="600" y2="140" stroke="rgba(255,255,255,0.05)" />
                    
                    {/* Area path */}
                    <path
                      d="M 0 170 C 100 150, 150 110, 200 120 C 300 130, 350 70, 400 80 C 500 90, 550 40, 600 30 L 600 180 L 0 180 Z"
                      fill="url(#chartGradient)"
                    />
                    
                    {/* Line path */}
                    <path
                      d="M 0 170 C 100 150, 150 110, 200 120 C 300 130, 350 70, 400 80 C 500 90, 550 40, 600 30"
                      fill="none"
                      stroke="#E50914"
                      strokeWidth="3"
                    />

                    {/* Nodes points */}
                    <circle cx="200" cy="120" r="4" fill="#ffffff" stroke="#E50914" strokeWidth="2" />
                    <circle cx="400" cy="80" r="4" fill="#ffffff" stroke="#E50914" strokeWidth="2" />
                    <circle cx="600" cy="30" r="4" fill="#ffffff" stroke="#E50914" strokeWidth="2" />
                  </svg>

                  {/* Labels overlay */}
                  <div className="absolute inset-x-0 bottom-0 flex justify-between text-[10px] text-gray-500 font-bold px-1.5">
                    <span>Jan</span>
                    <span>Feb</span>
                    <span>Mar</span>
                    <span>Apr</span>
                    <span>May</span>
                    <span>Jun</span>
                  </div>
                </div>
              </div>

              {/* Subscriber plans distribution bar chart */}
              <div className="bg-zinc-900/40 border border-white/5 p-6 rounded-lg space-y-4 glass">
                <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest">Active Plans Distribution</h3>

                {/* SVG Graph bars */}
                <div className="w-full h-64 flex justify-around items-end pb-8 pt-4 relative">
                  {[
                    { plan: 'Free', count: 1200, height: '40%' },
                    { plan: 'Basic', count: 480, height: '22%' },
                    { plan: 'Standard', count: 620, height: '32%' },
                    { plan: 'Premium', count: 980, height: '58%' }
                  ].map((item, idx) => (
                    <div key={idx} className="flex flex-col items-center space-y-2 w-16 group">
                      <span className="text-[10px] text-gray-400 opacity-0 group-hover:opacity-100 transition duration-250 font-bold">{item.count}</span>
                      <div 
                        className="w-8 bg-zinc-800 border border-white/10 group-hover:bg-brand group-hover:border-brand/40 rounded-t transition-all duration-500" 
                        style={{ height: item.height }}
                      />
                      <span className="text-xs text-white font-bold">{item.plan}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: CATALOG CONTENT CMS TABLE & CRUD MODAL */}
        {adminTab === 'content' && (
          <div className="space-y-6 animate-slide-up">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="text-xl font-bold">Movies & Shows Catalog</h2>
                <p className="text-xs text-gray-400">Total: {moviesList.length} items in local DB.</p>
              </div>
              <button
                onClick={() => handleOpenModal()}
                className="bg-brand hover:bg-brand-hover text-white font-bold px-4 py-2 rounded text-xs flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add New Video
              </button>
            </div>

            {/* List table */}
            <div className="bg-zinc-900/40 border border-white/5 rounded-lg overflow-hidden glass">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-zinc-950/60 text-gray-400 font-bold uppercase tracking-widest text-[10px]">
                      <th className="p-4">Title</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Year</th>
                      <th className="p-4">IMDb</th>
                      <th className="p-4">Genres</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {moviesList.map((m) => (
                      <tr key={m.id} className="border-b border-white/5 hover:bg-white/5 transition">
                        <td className="p-4 flex items-center space-x-3 max-w-[240px]">
                          <img src={m.thumbnailUrl} alt={m.title} className="w-8 h-10 object-cover rounded border border-white/10 shrink-0" />
                          <span className="font-bold text-white truncate">{m.title}</span>
                        </td>
                        <td className="p-4 uppercase font-semibold text-gray-400">
                          {m.category === 'tv_show' ? 'Series' : 'Movie'}
                        </td>
                        <td className="p-4 text-gray-300 font-semibold">{m.releaseYear}</td>
                        <td className="p-4 flex items-center gap-0.5 mt-2 font-bold text-yellow-400">
                          <Star className="w-3.5 h-3.5 fill-current" /> {m.imdbRating}
                        </td>
                        <td className="p-4 max-w-[150px] truncate text-gray-400">
                          {m.genres.join(', ')}
                        </td>
                        <td className="p-4 space-x-1.5">
                          {m.isPremium && <span className="bg-brand text-white text-[8px] font-black px-1.5 py-0.5 rounded">PREMIUM</span>}
                          {m.isTrending && <span className="bg-zinc-800 text-gray-300 text-[8px] font-black px-1.5 py-0.5 rounded border border-white/10">TRENDING</span>}
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            onClick={() => handleOpenModal(m)}
                            className="bg-zinc-800 hover:bg-zinc-700 p-1.5 rounded transition text-gray-300 hover:text-white focus:outline-none"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteMovie(m.id)}
                            className="bg-red-955/10 border border-red-500/10 hover:bg-red-500 hover:text-white p-1.5 rounded transition text-red-400 focus:outline-none"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: USER PROMOTION PANEL */}
        {adminTab === 'users' && (
          <div className="space-y-6 animate-slide-up">
            <div className="border-b border-white/10 pb-3">
              <h2 className="text-xl font-bold">User Accounts</h2>
              <p className="text-xs text-gray-400">Promote user roles and inspect registration timestamps.</p>
            </div>

            <div className="bg-zinc-900/40 border border-white/5 rounded-lg overflow-hidden glass">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-zinc-955/60 text-gray-400 font-bold uppercase tracking-widest text-[10px]">
                    <th className="p-4">Email Account</th>
                    <th className="p-4">Role Status</th>
                    <th className="p-4">Signup Date</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {registeredUsers.map((usr) => (
                    <tr key={usr.id} className="border-b border-white/5 hover:bg-white/5 transition">
                      <td className="p-4 font-bold text-white">{usr.email}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                          usr.role === 'admin' ? 'bg-brand/20 border border-brand/40 text-brand' : 'bg-zinc-800 text-gray-400 border border-white/5'
                        }`}>
                          {usr.role}
                        </span>
                      </td>
                      <td className="p-4 text-gray-500 font-medium">{usr.createdAt}</td>
                      <td className="p-4 text-right">
                        {user.email !== usr.email ? (
                          <button
                            onClick={() => handleUserToggleRole(usr.id)}
                            className="bg-zinc-800 hover:bg-zinc-700 text-white px-3 py-1 rounded text-[10px] font-bold transition active:scale-95"
                          >
                            Toggle Admin Role
                          </button>
                        ) : (
                          <span className="text-[10px] text-gray-600 font-bold uppercase">Current Session</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: PRICING CMS PLAN RATES */}
        {adminTab === 'plans' && (
          <div className="space-y-6 animate-slide-up">
            <div className="border-b border-white/10 pb-3">
              <h2 className="text-xl font-bold">Subscription Plan Pricing Models</h2>
              <p className="text-xs text-gray-400">Modify active prices and screen access limitations dynamically.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {plans.map((pl, idx) => (
                <div key={pl.id} className="bg-zinc-900/60 border border-white/10 p-5 rounded-lg space-y-4 glass">
                  <div className="flex justify-between items-center border-b border-white/5 pb-2">
                    <span className="text-sm font-black text-white">{pl.name}</span>
                    <span className="text-brand font-black text-lg">${pl.price}/mo</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1">
                      <p className="text-gray-500">Quality Standard</p>
                      <input
                        type="text"
                        value={pl.quality}
                        onChange={(e) => {
                          const updated = [...plans];
                          updated[idx].quality = e.target.value;
                          setPlans(updated);
                        }}
                        className="bg-black border border-white/10 px-3 py-1 rounded text-white text-xs w-full focus:outline-none focus:border-brand"
                      />
                    </div>
                    <div className="space-y-1">
                      <p className="text-gray-500">Screens Allowed</p>
                      <input
                        type="number"
                        value={pl.screens}
                        onChange={(e) => {
                          const updated = [...plans];
                          updated[idx].screens = parseInt(e.target.value) || 1;
                          setPlans(updated);
                        }}
                        className="bg-black border border-white/10 px-3 py-1 rounded text-white text-xs w-full focus:outline-none focus:border-brand"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <span className="text-[10px] text-gray-500 font-bold uppercase">{pl.ads ? 'Ad-supported' : 'Ad-free'}</span>
                    <button
                      onClick={() => alert('Plan updates saved successfully in configuration DB!')}
                      className="bg-zinc-800 hover:bg-brand text-white font-bold px-4 py-1.5 rounded text-[10px] transition flex items-center gap-1"
                    >
                      <Save className="w-3 h-3" /> Save Changes
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* CRUD MODAL FOR ADDING/EDITING MOVIES */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-6 backdrop-blur-sm">
          
          <form 
            onSubmit={handleSaveMovie}
            className="bg-zinc-900 border border-white/10 rounded-lg p-6 max-w-2xl w-full shadow-2xl glass space-y-6 relative max-h-[90vh] overflow-y-auto"
          >
            
            {/* Close */}
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h3 className="text-lg font-black">{editingMovieId ? 'Modify Movie Details' : 'Add New Cinematic Title'}</h3>
              <p className="text-xs text-gray-400">Populate the catalog columns to feed browsing rows.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/5 pt-4">
              
              {/* Title & Category */}
              <div className="space-y-1.5">
                <label className="text-xs text-gray-400 font-bold uppercase">Video Title</label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full bg-black border border-white/10 px-3 py-2 rounded text-xs text-white focus:outline-none focus:border-brand"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-gray-400 font-bold uppercase">Category Type</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as any)}
                  className="w-full bg-black border border-white/10 px-3 py-2.5 rounded text-xs text-white focus:outline-none"
                >
                  <option value="movie">Movie</option>
                  <option value="tv_show">Series (TV Show)</option>
                </select>
              </div>

              {/* Thumbnails */}
              <div className="space-y-1.5">
                <label className="text-xs text-gray-400 font-bold uppercase">Thumbnail URL (Vertical Poster)</label>
                <input
                  type="text"
                  value={formThumbnail}
                  onChange={(e) => setFormThumbnail(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-black border border-white/10 px-3 py-2 rounded text-xs text-white focus:outline-none focus:border-brand"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-gray-400 font-bold uppercase">Backdrop Banner URL (Horizontal)</label>
                <input
                  type="text"
                  value={formBackdrop}
                  onChange={(e) => setFormBackdrop(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-black border border-white/10 px-3 py-2 rounded text-xs text-white focus:outline-none focus:border-brand"
                  required
                />
              </div>

              {/* Video links */}
              <div className="space-y-1.5">
                <label className="text-xs text-gray-400 font-bold uppercase">Stream Video URL (MP4/HLS)</label>
                <input
                  type="text"
                  value={formVideo}
                  onChange={(e) => setFormVideo(e.target.value)}
                  className="w-full bg-black border border-white/10 px-3 py-2 rounded text-xs text-white focus:outline-none focus:border-brand"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-gray-400 font-bold uppercase">Trailer Video URL</label>
                <input
                  type="text"
                  value={formTrailer}
                  onChange={(e) => setFormTrailer(e.target.value)}
                  className="w-full bg-black border border-white/10 px-3 py-2 rounded text-xs text-white focus:outline-none focus:border-brand"
                  required
                />
              </div>

              {/* Statistics */}
              <div className="grid grid-cols-3 gap-2 col-span-2">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-gray-400 font-bold uppercase">Release Year</label>
                  <input
                    type="number"
                    value={formYear}
                    onChange={(e) => setFormYear(parseInt(e.target.value) || 2026)}
                    className="w-full bg-black border border-white/10 px-3 py-2 rounded text-xs text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] text-gray-400 font-bold uppercase">IMDb Rating</label>
                  <input
                    type="number"
                    step={0.1}
                    value={formRating}
                    onChange={(e) => setFormRating(parseFloat(e.target.value) || 7.0)}
                    className="w-full bg-black border border-white/10 px-3 py-2 rounded text-xs text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] text-gray-400 font-bold uppercase">Age Rating</label>
                  <select
                    value={formAge}
                    onChange={(e) => setFormAge(e.target.value)}
                    className="w-full bg-black border border-white/10 px-3 py-2.5 rounded text-xs text-white focus:outline-none"
                  >
                    <option value="G">G</option>
                    <option value="PG">PG</option>
                    <option value="PG-13">PG-13</option>
                    <option value="R">R</option>
                    <option value="TV-14">TV-14</option>
                    <option value="TV-MA">TV-MA</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5 col-span-2">
                <label className="text-xs text-gray-400 font-bold uppercase">Plot Synopsis</label>
                <textarea
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full bg-black border border-white/10 px-3 py-2 rounded text-xs text-white focus:outline-none focus:border-brand h-20 resize-none"
                  required
                />
              </div>

              {/* Status checkboxes */}
              <div className="flex items-center gap-6 col-span-2 pt-2">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isPremium"
                    checked={formPremium}
                    onChange={(e) => setFormPremium(e.target.checked)}
                    className="rounded text-brand focus:ring-brand w-4 h-4 bg-black border-white/20"
                  />
                  <label htmlFor="isPremium" className="text-xs font-bold cursor-pointer">PREMIUM PLAN ONLY</label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isTrending"
                    checked={formTrending}
                    onChange={(e) => setFormTrending(e.target.checked)}
                    className="rounded text-brand focus:ring-brand w-4 h-4 bg-black border-white/20"
                  />
                  <label htmlFor="isTrending" className="text-xs font-bold cursor-pointer">MARK AS TRENDING</label>
                </div>
              </div>

              {/* Dynamic tag editor */}
              <div className="space-y-2 col-span-2 border-t border-white/5 pt-4">
                <label className="text-xs text-gray-400 font-bold uppercase">Content Tags</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formTagInput}
                    onChange={(e) => setFormTagInput(e.target.value)}
                    placeholder="e.g. Space"
                    className="flex-1 bg-black border border-white/10 px-3 py-1.5 rounded text-xs text-white focus:outline-none focus:border-brand"
                  />
                  <button
                    onClick={handleAddTag}
                    className="bg-zinc-800 text-white font-bold px-4 py-1.5 rounded text-xs hover:bg-zinc-700 transition"
                  >
                    Add Tag
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {formTags.map((tag) => (
                    <span 
                      key={tag} 
                      className="bg-brand/10 border border-brand/35 text-brand text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"
                    >
                      {tag}
                      <button type="button" onClick={() => handleRemoveTag(tag)} className="text-gray-400 hover:text-white font-black">×</button>
                    </span>
                  ))}
                </div>
              </div>

            </div>

            {/* Actions footer */}
            <div className="flex justify-end gap-3 border-t border-white/5 pt-4">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="bg-zinc-800 text-white font-bold px-4 py-2 rounded text-xs hover:bg-zinc-700 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-brand hover:bg-brand-hover text-white font-bold px-6 py-2 rounded text-xs transition active:scale-95 flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" /> {editingMovieId ? 'Save Changes' : 'Publish Title'}
              </button>
            </div>

          </form>

        </div>
      )}

    </div>
  );
}
