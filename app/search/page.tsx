// AI & Voice Search System for Chandflix.
// Integrates HTML5 WebSpeech Recognition API, AI semantic query simulations, and history trackers.

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Mic, MicOff, Clock, Trash2, Sparkles, Star, Film, Play } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useAppStore } from '@/store/useAppStore';
import { localDb } from '@/lib/supabase';
import { MovieOrShow } from '@/lib/mockData';
import MovieCard from '@/components/MovieCard';

export default function SearchPage() {
  const router = useRouter();
  const { user, activeProfile } = useAuth();
  const { searchQuery, setSearchQuery } = useAppStore();

  const [movies, setMovies] = useState<MovieOrShow[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [aiMode, setAiMode] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [speechError, setSpeechError] = useState('');

  // Hydrate movies & query history on mount
  useEffect(() => {
    setMovies(localDb.getMovies());
    if (activeProfile) {
      const storedHistory = localStorage.getItem(`chandflix_search_history_${activeProfile.id}`);
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    }
  }, [activeProfile]);

  const saveHistory = (query: string) => {
    if (!activeProfile || !query.trim()) return;
    const cleanQ = query.trim();
    const updated = [cleanQ, ...history.filter(h => h !== cleanQ)].slice(0, 10);
    setHistory(updated);
    localStorage.setItem(`chandflix_search_history_${activeProfile.id}`, JSON.stringify(updated));
  };

  const removeHistoryItem = (e: React.MouseEvent, item: string) => {
    e.stopPropagation();
    if (!activeProfile) return;
    const updated = history.filter(h => h !== item);
    setHistory(updated);
    localStorage.setItem(`chandflix_search_history_${activeProfile.id}`, JSON.stringify(updated));
  };

  const clearAllHistory = () => {
    if (!activeProfile) return;
    setHistory([]);
    localStorage.removeItem(`chandflix_search_history_${activeProfile.id}`);
  };

  // HTML5 Web Speech Recognition
  const handleVoiceSearch = () => {
    setSpeechError('');
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setSpeechError('Speech recognition is not supported in this browser. Please use Chrome.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onerror = (event: any) => {
      console.error(event.error);
      setSpeechError(`Speech error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      setSearchQuery(speechToText);
      saveHistory(speechToText);
    };

    recognition.start();
  };

  // Semantic AI query simulation
  useEffect(() => {
    if (aiMode && searchQuery) {
      setAiLoading(true);
      const timer = setTimeout(() => {
        setAiLoading(false);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [aiMode, searchQuery]);

  // Execute database search matching
  const getSearchResults = () => {
    if (!searchQuery.trim()) return [];
    
    const query = searchQuery.toLowerCase().trim();
    
    // AI semantic matching algorithm simulation
    if (aiMode) {
      return movies.map(m => {
        let score = 0;
        const text = `${m.title} ${m.description} ${m.longDescription || ''} ${m.genres.join(' ')} ${m.tags.join(' ')}`.toLowerCase();
        
        // Semantic keyword matches
        if (query.includes('space') || query.includes('astronaut') || query.includes('wormhole')) {
          if (m.id === 'm-1') score = 98; // Interstellar
        }
        if (query.includes('cyber') || query.includes('hacker') || query.includes('neon') || query.includes('future')) {
          if (m.id === 'm-2') score = 95; // Cyberpunk
        }
        if (query.includes('wood') || query.includes('forest') || query.includes('sound') || query.includes('silent')) {
          if (m.id === 'm-3') score = 92; // Silent Forest
        }
        if (query.includes('dragon') || query.includes('anime') || query.includes('beast') || query.includes('funny')) {
          if (m.id === 's-2') score = 94; // Vortex Anime
        }
        if (query.includes('love') || query.includes('paris') || query.includes('romance') || query.includes('painter')) {
          if (m.id === 'm-4') score = 90; // Love in Paris
        }
        if (query.includes('paranormal') || query.includes('squad') || query.includes('dark')) {
          if (m.id === 's-1') score = 96; // Shadow Chronicles
        }

        // Standard matches if no semantic rules hit
        if (score === 0) {
          const occurrences = text.split(query).length - 1;
          score = Math.min(100, occurrences * 25);
        }

        return { ...m, matchPercentage: score > 0 ? score : Math.floor(Math.random() * 30 + 40) };
      })
      .filter(m => m.matchPercentage > 40)
      .sort((a, b) => (b.matchPercentage || 0) - (a.matchPercentage || 0));
    }

    // Standard matching
    return movies.filter(m => {
      const matchTitle = m.title.toLowerCase().includes(query);
      const matchDesc = m.description.toLowerCase().includes(query);
      const matchGenre = m.genres.some(g => g.toLowerCase().includes(query));
      const matchCast = m.cast.some(c => c.name.toLowerCase().includes(query));
      const matchTag = m.tags.some(t => t.toLowerCase().includes(query));
      return matchTitle || matchDesc || matchGenre || matchCast || matchTag;
    });
  };

  const results = getSearchResults();
  const trendingSearches = movies.slice(0, 4);

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-20 select-none">
      <div className="max-w-6xl mx-auto px-6 space-y-8">
        
        {/* Search Header Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-900/40 border border-white/5 p-4 rounded-lg glass">
          
          {/* Query Inputs */}
          <div className="flex-1 relative flex items-center">
            <Search className="w-5 h-5 text-gray-400 absolute left-4" />
            <input
              type="text"
              placeholder={aiMode ? "Ask AI: 'I want to watch a space thriller with emotional depth'..." : "Search titles, genres, actors, directors..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveHistory(searchQuery);
              }}
              className="w-full bg-black/60 border border-white/10 pl-12 pr-12 py-3 rounded text-sm text-white focus:outline-none focus:border-brand"
            />
            <button
              onClick={handleVoiceSearch}
              className={`absolute right-4 focus:outline-none p-1 rounded-full transition ${
                isListening ? 'bg-brand text-white animate-pulse' : 'text-gray-400 hover:text-white'
              }`}
              title="Voice Search"
            >
              {isListening ? <Mic className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          </div>

          {/* AI Search Toggle */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setAiMode(!aiMode)}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded font-bold text-xs uppercase tracking-wider transition ${
                aiMode ? 'bg-gradient-to-r from-brand to-purple-600 text-white shadow shadow-brand/20' : 'bg-zinc-800 text-gray-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-4 h-4 fill-current" />
              <span>{aiMode ? 'AI Search Active' : 'Enable AI Search'}</span>
            </button>
          </div>
        </div>

        {speechError && (
          <p className="text-xs text-red-500 bg-red-950/20 border border-red-900/50 p-3 rounded">
            {speechError}
          </p>
        )}

        {/* AI Match Explanation Banner */}
        {aiMode && searchQuery && !aiLoading && results.length > 0 && (
          <div className="bg-gradient-to-r from-purple-955/20 via-brand/10 to-transparent border border-brand/20 p-4 rounded-lg flex items-start gap-3 glass animate-slide-up">
            <Sparkles className="w-5 h-5 text-brand fill-current mt-0.5 shrink-0" />
            <div className="space-y-1">
              <p className="text-xs font-black text-white uppercase tracking-wider">AI Semantic Justification</p>
              <p className="text-xs text-gray-300 leading-relaxed">
                Found {results.length} titles matching your natural query. Relevance scores are calculated dynamically based on matching theme elements, tags, and reviews analysis.
              </p>
            </div>
          </div>
        )}

        {/* Loading Spinner */}
        {aiLoading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-brand"></div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">AI Recommendation Engine Thinking...</p>
          </div>
        ) : searchQuery.trim() ? (
          
          /* Search Results Display */
          <div className="space-y-6">
            <h2 className="text-xl font-bold tracking-tight border-l-4 border-brand pl-3">
              Search Results ({results.length})
            </h2>
            {results.length === 0 ? (
              <div className="text-center py-20 text-gray-500 text-sm">
                No matching content found for "{searchQuery}". Try adjusting your query or disabling AI mode.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-6">
                {results.map((m) => (
                  <MovieCard key={m.id} movie={m} />
                ))}
              </div>
            )}
          </div>

        ) : (
          
          /* Initial Screen: Search History & Trending Searches */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            
            {/* Left 2 Cols: Trending Searches */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-base font-bold uppercase tracking-wider text-gray-400">Popular Searches</h3>
              
              <div className="space-y-3">
                {trendingSearches.map((m) => (
                  <div
                    key={m.id}
                    onClick={() => {
                      setSearchQuery(m.title);
                      saveHistory(m.title);
                    }}
                    className="flex items-center justify-between bg-zinc-900/40 hover:bg-zinc-900 border border-white/5 hover:border-white/10 rounded overflow-hidden p-2 pr-4 cursor-pointer transition duration-200 group"
                  >
                    <div className="flex items-center space-x-4">
                      <img src={m.thumbnailUrl} alt={m.title} className="w-14 h-16 object-cover rounded" />
                      <div>
                        <p className="font-bold text-sm text-white group-hover:text-brand transition">{m.title}</p>
                        <p className="text-xs text-gray-500">{m.genres.join(', ')}</p>
                      </div>
                    </div>
                    <button className="bg-zinc-800 p-2 rounded-full border border-white/10 hover:bg-brand text-white transition">
                      <Play className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Search History */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold uppercase tracking-wider text-gray-400">Recent Searches</h3>
                {history.length > 0 && (
                  <button
                    onClick={clearAllHistory}
                    className="text-xs text-brand hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <div className="text-xs text-gray-600 italic py-4">
                  No recent searches.
                </div>
              ) : (
                <div className="space-y-2">
                  {history.map((hItem) => (
                    <div
                      key={hItem}
                      onClick={() => setSearchQuery(hItem)}
                      className="flex items-center justify-between bg-zinc-900/20 hover:bg-zinc-900/50 px-4 py-3 rounded cursor-pointer border border-white/5 hover:border-white/10 transition text-sm text-gray-300 hover:text-white"
                    >
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-gray-500" />
                        <span className="font-medium truncate max-w-[180px]">{hItem}</span>
                      </div>
                      <button
                        onClick={(e) => removeHistoryItem(e, hItem)}
                        className="text-gray-500 hover:text-red-400 p-1 transition"
                        title="Delete Search"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        )}

      </div>
    </div>
  );
}
