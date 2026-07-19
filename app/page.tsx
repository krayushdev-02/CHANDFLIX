// Cinematic Netflix-inspired Landing Page for Chandflix.
// Features pricing plan grids, expandable FAQs, and dynamic auth redirects.

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, Play, Film, Tv, Monitor, Plus, Minus, Check } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { MOCK_PLANS } from '../lib/mockData';

export default function LandingPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    if (!loading && user) {
      router.push('/browse');
    }
  }, [user, loading, router]);

  const handleGetStarted = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      router.push(`/auth?email=${encodeURIComponent(email)}`);
    } else {
      router.push('/auth');
    }
  };

  const faqs = [
    {
      q: 'What is Chandflix?',
      a: 'Chandflix is a premium, AI-powered streaming service that offers a wide variety of award-winning TV shows, movies, anime, documentaries, and more on thousands of internet-connected devices. You can watch as much as you want, whenever you want – all for one low monthly price.'
    },
    {
      q: 'How much does Chandflix cost?',
      a: 'Watch Chandflix on your smartphone, tablet, Smart TV, laptop, or streaming device, all for one fixed monthly fee. Plans range from free (ad-supported) to $14.99 a month. No extra costs, no contracts.'
    },
    {
      q: 'Where can I watch?',
      a: 'Watch anywhere, anytime. Sign in with your Chandflix account to watch instantly on the web at chandflix.com from your personal computer or on any internet-connected device. You can also download your favorite shows to watch offline.'
    },
    {
      q: 'How do I cancel?',
      a: 'Chandflix is flexible. There are no pesky contracts and no commitments. You can easily cancel your account online in two clicks. There are no cancellation fees – start or stop your account anytime.'
    },
    {
      q: 'What can I watch on Chandflix?',
      a: 'Chandflix has an extensive library of feature films, documentaries, TV shows, anime, and award-winning originals. Watch as much as you want, anytime you want, optimized by AI recommendations.'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans relative overflow-x-hidden">
      
      {/* Cinematic Hero Section */}
      <div className="relative h-[85vh] md:h-[95vh] w-full flex items-center justify-center bg-cover bg-center"
           style={{ backgroundImage: `linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.5) 60%, rgba(0,0,0,0.85) 100%), url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1920&auto=format&fit=crop')` }}>
        
        {/* Floating gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/60 pointer-events-none" />

        <div className="max-w-4xl mx-auto px-6 text-center space-y-6 z-10 animate-slide-up">
          <span className="bg-brand/20 border border-brand/50 text-brand text-xs font-bold px-3 py-1.5 rounded-full tracking-widest uppercase">
            Now Streaming: Next-Gen Entertainment
          </span>
          <h1 className="text-4xl md:text-7xl font-black tracking-tight leading-tight">
            Unlimited Movies, <br />
            <span className="text-brand">Series & Entertainment.</span>
          </h1>
          <p className="text-lg md:text-2xl text-gray-300 font-medium">
            Watch anywhere. Cancel anytime. Powered by AI suggestions.
          </p>

          <form onSubmit={handleGetStarted} className="flex flex-col md:flex-row items-center justify-center gap-3 pt-4 max-w-2xl mx-auto">
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full md:flex-1 bg-black/60 border border-white/20 px-5 py-4 rounded text-white focus:outline-none focus:border-brand transition text-base"
              required
            />
            <button
              type="submit"
              className="w-full md:w-auto bg-brand hover:bg-brand-hover text-white font-bold px-8 py-4 rounded text-base flex items-center justify-center gap-2 transition duration-300 shadow-lg shadow-brand/20 active:scale-95"
            >
              Get Started <ChevronRight className="w-5 h-5" />
            </button>
          </form>
          <p className="text-xs text-gray-400">Ready to watch? Enter your email to create or restart your membership.</p>
        </div>
      </div>

      {/* Feature Split Panels */}
      <section className="py-16 border-t-8 border-zinc-900 px-6 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-zinc-900/40 border border-white/5 p-8 rounded-lg space-y-4 hover:border-brand/20 transition duration-300">
          <div className="bg-brand/10 p-3 rounded-full w-fit text-brand">
            <Tv className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold">Enjoy on your TV</h3>
          <p className="text-sm text-gray-400 leading-relaxed">Watch on Smart TVs, Playstation, Xbox, Chromecast, Apple TV, Blu-ray players, and more.</p>
        </div>
        <div className="bg-zinc-900/40 border border-white/5 p-8 rounded-lg space-y-4 hover:border-brand/20 transition duration-300">
          <div className="bg-brand/10 p-3 rounded-full w-fit text-brand">
            <Monitor className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold">Watch everywhere</h3>
          <p className="text-sm text-gray-400 leading-relaxed">Stream unlimited movies and TV shows on your phone, tablet, laptop, and desktop computer.</p>
        </div>
        <div className="bg-zinc-900/40 border border-white/5 p-8 rounded-lg space-y-4 hover:border-brand/20 transition duration-300">
          <div className="bg-brand/10 p-3 rounded-full w-fit text-brand">
            <Film className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold">Kids Mode Profiles</h3>
          <p className="text-sm text-gray-400 leading-relaxed">Send kids on adventures with their favorite characters in a space designed just for them — free with membership.</p>
        </div>
      </section>

      {/* Pricing Plans Grid */}
      <section className="py-20 border-t-8 border-zinc-900 bg-zinc-900/20 px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-5xl font-black tracking-tight">Choose the Plan That Fits You</h2>
            <p className="text-gray-400">Upgrade, downgrade, or cancel anytime. High quality guarantees.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {MOCK_PLANS.map((plan) => (
              <div
                key={plan.id}
                className="bg-zinc-900/60 border border-white/10 rounded-lg p-6 flex flex-col justify-between hover:border-brand transition duration-300 relative overflow-hidden"
              >
                {plan.name === 'Premium Ultra HD' && (
                  <span className="absolute top-3 right-3 bg-brand text-white font-bold text-[8px] tracking-widest uppercase px-2 py-0.5 rounded-full">
                    POPULAR
                  </span>
                )}
                <div>
                  <h3 className="text-lg font-bold text-white mb-2">{plan.name}</h3>
                  <div className="flex items-baseline space-x-1 mb-4">
                    <span className="text-3xl font-black">${plan.price}</span>
                    <span className="text-gray-400 text-xs">/month</span>
                  </div>
                  <div className="border-t border-white/10 my-4 pt-4 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Resolution</span>
                      <span className="font-semibold text-white">{plan.quality}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Active Screens</span>
                      <span className="font-semibold text-white">{plan.screens}</span>
                    </div>
                  </div>
                  <ul className="space-y-2.5 text-xs text-gray-300 mt-6">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start space-x-2">
                        <Check className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => router.push('/auth')}
                  className="w-full bg-white text-black hover:bg-brand hover:text-white font-bold py-2.5 rounded mt-8 text-xs transition duration-300 active:scale-95"
                >
                  Choose {plan.name}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Accordion FAQ Section */}
      <section className="py-20 border-t-8 border-zinc-900 px-6">
        <div className="max-w-3xl mx-auto space-y-12">
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-center">Frequently Asked Questions</h2>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="bg-zinc-900 rounded">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left font-bold text-lg md:text-xl text-white hover:bg-zinc-800 transition focus:outline-none rounded-t"
                >
                  <span>{faq.q}</span>
                  {openFaq === i ? <Minus className="w-5 h-5 text-gray-400" /> : <Plus className="w-5 h-5 text-gray-400" />}
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-6 pt-2 text-sm md:text-base text-gray-300 leading-relaxed border-t border-white/5 animate-fade-in">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleGetStarted} className="flex flex-col md:flex-row items-center justify-center gap-3 pt-8 max-w-2xl mx-auto">
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full md:flex-1 bg-black/60 border border-white/20 px-5 py-4 rounded text-white focus:outline-none focus:border-brand transition text-base"
              required
            />
            <button
              type="submit"
              className="w-full md:w-auto bg-brand hover:bg-brand-hover text-white font-bold px-8 py-4 rounded text-base flex items-center justify-center gap-2 transition duration-300 shadow-lg shadow-brand/20 active:scale-95"
            >
              Get Started <ChevronRight className="w-5 h-5" />
            </button>
          </form>
        </div>
      </section>

    </div>
  );
}
