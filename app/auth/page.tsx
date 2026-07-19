// Premium Glassmorphic Authentication Portal for Chandflix.
// Prefills incoming email params, toggles password visibility, and triggers simulated sign-ins and magic links.

'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, Sparkles, CheckCircle2, Chrome, Github, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams.get('email') || '';

  const { login, user, loading } = useAuth();

  // Tab State
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  
  // Inputs State
  const [email, setEmail] = useState(emailParam);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  
  // Flow states
  const [isMagicLink, setIsMagicLink] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!loading && user) {
      router.push('/browse');
    }
  }, [user, loading, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (isMagicLink) {
      if (email.trim()) {
        setMagicLinkSent(true);
        setTimeout(() => {
          login(email.trim());
          router.push('/browse');
        }, 1800);
      }
      return;
    }

    if (authTab === 'signin') {
      if (email.trim() && password.trim()) {
        login(email.trim());
        router.push('/browse');
      } else {
        setAuthError('Please fill in both email and password.');
      }
    } else {
      if (email.trim() && password.trim() && name.trim()) {
        login(email.trim());
        router.push('/browse');
      } else {
        setAuthError('Please fill in all signup columns.');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen bg-black text-white flex items-center justify-center p-6 relative bg-cover bg-center"
      style={{ backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0.9) 100%), url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1200&auto=format&fit=crop')` }}
    >
      
      {/* Auth Card container */}
      <div className="w-full max-w-md bg-zinc-950/85 border border-white/10 p-8 rounded-lg shadow-2xl glass z-10 animate-scale-up space-y-6">
        
        {/* Logo */}
        <div className="text-center">
          <span className="text-brand font-black text-3xl tracking-tighter cursor-pointer" onClick={() => router.push('/')}>
            CHANDFLIX
          </span>
          <p className="text-xs text-gray-400 mt-1">Unlimited movies, series & entertainment.</p>
        </div>

        {/* Tab switchers */}
        {!magicLinkSent && (
          <div className="flex bg-black p-1 rounded border border-white/5">
            <button
              onClick={() => {
                setAuthTab('signin');
                setIsMagicLink(false);
                setAuthError('');
              }}
              className={`flex-1 py-1.5 rounded text-xs font-bold uppercase transition ${
                authTab === 'signin' && !isMagicLink ? 'bg-zinc-800 text-white' : 'text-gray-500 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setAuthTab('signup');
                setIsMagicLink(false);
                setAuthError('');
              }}
              className={`flex-1 py-1.5 rounded text-xs font-bold uppercase transition ${
                authTab === 'signup' ? 'bg-zinc-800 text-white' : 'text-gray-500 hover:text-white'
              }`}
            >
              Sign Up
            </button>
          </div>
        )}

        {magicLinkSent ? (
          /* Success overlay for magic link */
          <div className="py-12 text-center space-y-4 animate-scale-up">
            <CheckCircle2 className="w-12 h-12 text-green-400 mx-auto animate-bounce" />
            <div className="space-y-1">
              <p className="font-bold text-white text-sm">Magic Link Dispatched!</p>
              <p className="text-xs text-gray-500">Checking credentials. Logging in automatically...</p>
            </div>
          </div>
        ) : (
          /* Standard credentials/magic link inputs */
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {authError && (
              <p className="text-xs text-red-500 bg-red-950/20 border border-red-900/50 p-2.5 rounded flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" /> {authError}
              </p>
            )}

            {authTab === 'signup' && (
              <div className="space-y-1.5">
                <label className="text-xs text-gray-400 font-bold uppercase">Name</label>
                <input
                  type="text"
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-black border border-white/10 px-4 py-2.5 rounded text-sm text-white focus:outline-none focus:border-brand"
                  required
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs text-gray-400 font-bold uppercase">Email Account</label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-gray-500 absolute left-4" />
                <input
                  type="email"
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black border border-white/10 pl-11 pr-4 py-2.5 rounded text-sm text-white focus:outline-none focus:border-brand"
                  required
                />
              </div>
            </div>

            {!isMagicLink && (
              <div className="space-y-1.5">
                <label className="text-xs text-gray-400 font-bold uppercase flex justify-between">
                  <span>Password</span>
                  {authTab === 'signin' && (
                    <button 
                      type="button" 
                      onClick={() => {
                        setIsMagicLink(true);
                        setAuthError('');
                      }} 
                      className="text-[10px] text-brand hover:underline"
                    >
                      Use Magic Link instead?
                    </button>
                  )}
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-gray-500 absolute left-4" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-black border border-white/10 pl-11 pr-12 py-2.5 rounded text-sm text-white focus:outline-none focus:border-brand"
                    required={!isMagicLink}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 text-gray-500 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-brand hover:bg-brand-hover text-white font-bold py-3 rounded text-sm transition duration-300 active:scale-95 cursor-pointer mt-4"
            >
              {isMagicLink ? 'Send Magic Link' : authTab === 'signin' ? 'Sign In' : 'Sign Up'}
            </button>
          </form>
        )}

        {/* Social connections separator */}
        {!magicLinkSent && (
          <div className="space-y-4">
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-x-0 h-px bg-white/10"></div>
              <span className="bg-zinc-950 px-3 text-[10px] text-gray-500 uppercase tracking-widest relative z-10">Or Connect With</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  login('google-user@gmail.com');
                  router.push('/browse');
                }}
                className="flex items-center justify-center gap-2 border border-white/10 hover:border-white/20 bg-black py-2.5 rounded text-xs text-gray-300 hover:text-white transition active:scale-95 focus:outline-none"
              >
                <Chrome className="w-4 h-4" /> Google
              </button>
              <button
                onClick={() => {
                  login('github-user@gmail.com');
                  router.push('/browse');
                }}
                className="flex items-center justify-center gap-2 border border-white/10 hover:border-white/20 bg-black py-2.5 rounded text-xs text-gray-300 hover:text-white transition active:scale-95 focus:outline-none"
              >
                <Github className="w-4 h-4" /> GitHub
              </button>
            </div>
          </div>
        )}

        {/* Admin Direct Access guide */}
        {!magicLinkSent && (
          <div className="bg-brand/10 border border-brand/20 p-3.5 rounded flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-brand fill-current shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="text-[10px] font-black text-white uppercase tracking-wider">Direct Admin Preview</p>
              <p className="text-[10px] text-gray-400 leading-normal">
                To test the complete content CMS and Analytics features directly, sign in using <span className="text-white font-bold">admin@chandflix.com</span>.
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div></div>}>
      <AuthContent />
    </Suspense>
  );
}
