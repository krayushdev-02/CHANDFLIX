// Cinematic Browse Portal for Chandflix.
// Manages profile PIN protection wall, hero banners, watch progress rows, and dynamic catalog filtering.

'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Play, Info, Volume2, VolumeX, Filter, RotateCcw, AlertTriangle, Key } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useAppStore } from '@/store/useAppStore';
import { localDb } from '@/lib/supabase';
import { MovieOrShow } from '@/lib/mockData';
import MovieRow from '@/components/MovieRow';
import MovieCard from '@/components/MovieCard';

function BrowseContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, activeProfile, loading } = useAuth();
  const { isMuted, setIsMuted, watchlist } = useAppStore();

  // Route Filters
  const typeFilter = searchParams.get('type'); // 'tv' or 'movie'
  const genreFilter = searchParams.get('genre');
  const filterFilter = searchParams.get('filter'); // 'new' or 'mylist'
  
  // State
  const [movies, setMovies] = useState<MovieOrShow[]>([]);
  const [featuredMovie, setFeaturedMovie] = useState<MovieOrShow | null>(null);
  const [continueWatching, setContinueWatching] = useState<any[]>([]);
  const [watchlistMovies, setWatchlistMovies] = useState<MovieOrShow[]>([]);
  
  // Advanced Filter state
  const [showFilters, setShowFilters] = useState(false);
  const [filterGenre, setFilterGenre] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterRating, setFilterRating] = useState('');
  
  // PIN Protection State
  const [isPinVerified, setIsPinVerified] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // Hydrate movies & user actions
  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth');
      return;
    }

    if (activeProfile) {
      // Manage PIN check
      if (activeProfile.pinCode && !isPinVerified) {
        setIsPinVerified(false);
      } else {
        setIsPinVerified(true);
      }

      // Fetch database listings
      const allMovies = localDb.getMovies();
      setMovies(allMovies);
      
      // Select featured banner (e.g. Interstellar Odyssey)
      const featured = allMovies.find(m => m.id === 'm-1') || allMovies[0];
      setFeaturedMovie(featured);

      // Fetch Watch history progress rows
      const history = localDb.getWatchHistory(activeProfile.id);
      const historyWithMetadata = history.map(h => {
        const movieDetails = allMovies.find(m => m.id === h.contentId);
        return movieDetails ? { ...h, movie: movieDetails } : null;
      }).filter(Boolean);
      setContinueWatching(historyWithMetadata);

      // Fetch My List
      const mylistIds = localDb.getWatchlist(activeProfile.id);
      const mylistMovies = allMovies.filter(m => mylistIds.includes(m.id));
      setWatchlistMovies(mylistMovies);
    }
  }, [user, activeProfile, loading, isPinVerified, router]);

  // Reset PIN on profile swap
  useEffect(() => {
    setIsPinVerified(false);
    setPinInput('');
    setPinError('');
  }, [activeProfile?.id]);

  const handlePinVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeProfile && pinInput === activeProfile.pinCode) {
      setIsPinVerified(true);
      setPinError('');
    } else {
      setPinError('Incorrect PIN. Please try again.');
      setPinInput('');
    }
  };

  const handleResetFilters = () => {
    setFilterGenre('');
    setFilterYear('');
    setFilterRating('');
    router.push('/browse');
  };

  // Filter Catalog
  const getFilteredMovies = () => {
    let result = [...movies];
    
    // URL filters
    if (typeFilter) {
      result = result.filter(m => m.category === typeFilter);
    }
    if (genreFilter) {
      result = result.filter(m => m.genres.includes(genreFilter));
    }
    if (filterFilter === 'new') {
      result = result.filter(m => m.isTrending || m.releaseYear >= 2025);
    }
    if (filterFilter === 'mylist') {
      result = result.filter(m => watchlist.includes(m.id));
    }

    // Interactive form filters
    if (filterGenre) {
      result = result.filter(m => m.genres.includes(filterGenre));
    }
    if (filterYear) {
      result = result.filter(m => m.releaseYear.toString() === filterYear);
    }
    if (filterRating) {
      result = result.filter(m => m.imdbRating >= parseFloat(filterRating));
    }

    // Kids mode restrictions (Filter R-rated content)
    if (activeProfile?.isKidsMode) {
      result = result.filter(m => m.ageRating !== 'R' && m.ageRating !== 'TV-MA' && !m.genres.includes('Horror'));
    }

    return result;
  };

  const filteredMoviesList = getFilteredMovies();

  if (loading || !activeProfile) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div>
      </div>
    );
  }

  // 1. Render PIN Lock Overlay if locked
  if (activeProfile.pinCode && !isPinVerified) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center relative">
        {/* Blurred backdrop image */}
        <div className="absolute inset-0 bg-cover bg-center filter blur-md opacity-30"
             style={{ backgroundImage: `url('https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=600&auto=format&fit=crop')` }}>
        </div>
        
        <form onSubmit={handlePinVerify} className="relative bg-zinc-900/90 border border-white/10 p-8 rounded-lg shadow-2xl w-full max-w-sm text-center space-y-6 glass z-10 animate-scale-up">
          <div className="bg-brand/10 p-3 rounded-full w-fit mx-auto text-brand">
            <Key className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white">Profile Locked</h2>
            <p className="text-xs text-gray-400">Enter the 4-digit PIN to access {activeProfile.name}.</p>
          </div>

          <input
            type="password"
            maxLength={4}
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
            placeholder="••••"
            className="w-32 bg-black border border-white/20 px-4 py-3 rounded text-center tracking-widest text-xl text-white focus:outline-none focus:border-brand font-black"
            autoFocus
          />

          {pinError && (
            <p className="text-xs text-red-500 flex items-center gap-1.5 justify-center">
              <AlertTriangle className="w-3.5 h-3.5" /> {pinError}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => router.push('/')}
              className="flex-1 bg-zinc-800 text-white font-bold py-2 rounded text-sm hover:bg-zinc-700 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-brand text-white font-bold py-2 rounded text-sm hover:bg-brand-hover transition"
            >
              Unlock
            </button>
          </div>
        </form>
      </div>
    );
  }

  // 2. Render Main Browse Interface
  return (
    <div className="min-h-screen bg-black text-white pb-20 relative select-none">
      
      {/* Cinematic Hero Banner */}
      {featuredMovie && (
        <div className="relative h-[56.25vw] max-h-[85vh] w-full overflow-hidden bg-black">
          {/* Backdrop video or Image */}
          <div className="absolute inset-0 w-full h-full">
            <video
              src={featuredMovie.trailerUrl}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              className="w-full h-full object-cover scale-105"
            />
            {/* Ambient vignette gradients */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/50 pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-transparent pointer-events-none" />
          </div>

          {/* Banner content */}
          <div className="absolute left-6 md:left-12 bottom-[15%] max-w-xl space-y-4 md:space-y-6 z-20">
            <span className="bg-brand text-white text-[10px] font-black tracking-widest uppercase px-2 py-0.5 rounded shadow">
              Trending Movie
            </span>
            <h1 className="text-3xl md:text-6xl font-black tracking-tight drop-shadow-md">
              {featuredMovie.title}
            </h1>
            <p className="text-xs md:text-sm text-gray-300 drop-shadow max-w-md md:max-w-lg leading-relaxed hidden sm:block">
              {featuredMovie.description}
            </p>
            
            {/* Quick Match stats */}
            <div className="flex items-center space-x-3 text-xs">
              <span className="text-green-400 font-bold">{featuredMovie.matchPercentage}% Match</span>
              <span className="text-gray-400">{featuredMovie.releaseYear}</span>
              <span className="border border-gray-500 text-gray-400 px-1 py-0.25 text-[10px] rounded font-semibold">
                {featuredMovie.ageRating}
              </span>
              <span className="text-gray-400">{featuredMovie.duration}</span>
            </div>

            {/* Banner CTA Buttons */}
            <div className="flex items-center space-x-3 pt-2">
              <button
                onClick={() => router.push(`/watch/${featuredMovie.id}`)}
                className="bg-white hover:bg-white/80 text-black font-black px-6 py-2.5 rounded text-sm md:text-base flex items-center gap-2 shadow-lg hover:scale-105 transition duration-200 active:scale-95 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current text-black" /> Watch Now
              </button>
              <button
                onClick={() => router.push(`/movie/${featuredMovie.id}`)}
                className="bg-zinc-500/50 hover:bg-zinc-500/30 text-white font-semibold px-6 py-2.5 rounded text-sm md:text-base flex items-center gap-2 border border-white/10 backdrop-blur hover:scale-105 transition duration-200 active:scale-95 cursor-pointer"
              >
                <Info className="w-5 h-5" /> More Info
              </button>
            </div>
          </div>

          {/* Sound Muted & Age rating indicator right bottom */}
          <div className="absolute right-0 bottom-[18%] flex items-center space-x-3 z-20">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="bg-black/60 p-2 rounded-full border border-white/20 text-white hover:bg-black/80 transition"
              aria-label="Mute Toggle"
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <span className="bg-zinc-800/80 border-l-4 border-gray-400 pl-3 pr-8 py-1.5 text-xs text-gray-200 font-bold backdrop-blur">
              {featuredMovie.ageRating}
            </span>
          </div>

        </div>
      )}

      {/* Advanced Filter Panel trigger */}
      <div className="px-4 md:px-12 py-6 flex items-center justify-between border-t border-white/5 bg-gradient-to-b from-black to-zinc-950">
        <h3 className="text-gray-400 text-sm font-semibold uppercase tracking-wider">
          {typeFilter === 'tv' 
            ? 'TV Catalog' 
            : typeFilter === 'movie' 
            ? 'Movies Catalog' 
            : filterFilter === 'new' 
            ? 'New & Popular' 
            : filterFilter === 'mylist' 
            ? 'My Watchlist' 
            : 'All Entertainment'}
        </h3>
        
        <div className="flex items-center space-x-3">
          {(filterGenre || filterYear || filterRating) && (
            <button
              onClick={handleResetFilters}
              className="text-xs text-brand hover:underline flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear Filters
            </button>
          )}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-1.5 text-xs border border-white/20 bg-zinc-900 hover:bg-zinc-850 px-4 py-2 rounded font-bold text-gray-200"
          >
            <Filter className="w-4 h-4" /> Filters
          </button>
        </div>
      </div>

      {/* Filter Drawer */}
      {showFilters && (
        <div className="px-4 md:px-12 pb-8 pt-2 grid grid-cols-1 md:grid-cols-4 gap-4 animate-slide-up bg-zinc-950/90 border-b border-white/5">
          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 font-bold uppercase">Genre</label>
            <select
              value={filterGenre}
              onChange={(e) => setFilterGenre(e.target.value)}
              className="w-full bg-zinc-900 border border-white/10 px-3 py-2 rounded text-sm text-gray-200 focus:outline-none focus:border-brand"
            >
              <option value="">All Genres</option>
              <option value="Action">Action</option>
              <option value="Sci-Fi">Sci-Fi</option>
              <option value="Horror">Horror</option>
              <option value="Comedy">Comedy</option>
              <option value="Romance">Romance</option>
              <option value="Anime">Anime</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 font-bold uppercase">Release Year</label>
            <select
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="w-full bg-zinc-900 border border-white/10 px-3 py-2 rounded text-sm text-gray-200 focus:outline-none focus:border-brand"
            >
              <option value="">All Years</option>
              <option value="2026">2026</option>
              <option value="2025">2025</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 font-bold uppercase">Min Rating (IMDb)</label>
            <select
              value={filterRating}
              onChange={(e) => setFilterRating(e.target.value)}
              className="w-full bg-zinc-900 border border-white/10 px-3 py-2 rounded text-sm text-gray-200 focus:outline-none focus:border-brand"
            >
              <option value="">All Ratings</option>
              <option value="8.5">8.5+ Excellent</option>
              <option value="8.0">8.0+ Great</option>
              <option value="7.5">7.5+ Good</option>
              <option value="7.0">7.0+ Above Average</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => setShowFilters(false)}
              className="w-full bg-white text-black font-bold py-2 rounded text-sm hover:bg-brand hover:text-white transition duration-300"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

      {/* Conditional Row Filtering / Browse Grid */}
      {(filterGenre || filterYear || filterRating || typeFilter || filterFilter) ? (
        <div className="px-4 md:px-12 py-10 space-y-6">
          <h2 className="text-xl md:text-2xl font-bold border-l-4 border-brand pl-3">
            {typeFilter === 'tv' 
              ? 'TV Shows' 
              : typeFilter === 'movie' 
              ? 'Movies' 
              : filterFilter === 'new' 
              ? 'New & Popular' 
              : filterFilter === 'mylist' 
              ? 'My Watchlist' 
              : 'Filtered Results'}
          </h2>
          {filteredMoviesList.length === 0 ? (
            <div className="text-center py-20 text-gray-500 text-sm">
              No content matches your filters. Please try other criteria.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-6">
              {filteredMoviesList.map((m) => (
                <MovieCard key={m.id} movie={m} />
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Standard Dashboard Layout rows */
        <div className="space-y-10 md:space-y-14 mt-6">
          
          {/* Continue Watching (Watch History Progress) */}
          {continueWatching.length > 0 && (
            <div className="space-y-4 px-4 md:px-12 relative group select-none">
              <h2 className="text-white text-lg md:text-2xl font-bold tracking-tight">
                Continue Watching as {activeProfile.name}
              </h2>
              <div className="flex space-x-4 overflow-x-auto no-scrollbar py-2">
                {continueWatching.map((entry) => (
                  <div key={entry.contentId} className="relative flex-none w-48 bg-zinc-900 rounded-md overflow-hidden border border-white/5">
                    <img src={entry.movie.thumbnailUrl} alt={entry.movie.title} className="w-full h-28 object-cover" />
                    <div className="p-2 space-y-1.5">
                      <p className="font-bold text-xs truncate text-white">{entry.movie.title}</p>
                      {entry.contentType === 'episode' && (
                        <p className="text-[10px] text-gray-400">Season {entry.movie.episodes?.[0]?.seasonNumber} Ep {entry.movie.episodes?.[0]?.episodeNumber}</p>
                      )}
                      
                      {/* Progress Bar */}
                      <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden">
                        <div className="bg-brand h-full" style={{ width: `${entry.progressPercentage}%` }}></div>
                      </div>
                      <div className="flex justify-between items-center text-[9px] text-gray-400 pt-0.5">
                        <span>{entry.progressPercentage}% watched</span>
                        <button
                          onClick={() => router.push(`/watch/${entry.contentId}`)}
                          className="text-brand hover:underline flex items-center font-bold"
                        >
                          Resume
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Trending now Row */}
          <MovieRow title="Trending Now" movies={movies.filter(m => m.isTrending)} />

          {/* AI personalization recommendation row */}
          <MovieRow
            title="AI Recommended for You"
            movies={movies.map(m => ({
              ...m,
              // mock AI scoring dynamically
              matchPercentage: m.category === 'movie' ? 98 : 95
            })).sort((a,b) => b.matchPercentage - a.matchPercentage)}
          />

          {/* Watchlist Row */}
          {watchlistMovies.length > 0 && (
            <MovieRow title="My Watchlist" movies={watchlistMovies} />
          )}

          {/* Specific genre rows */}
          <MovieRow title="Action Blockbusters" movies={movies.filter(m => m.genres.includes('Action'))} />
          <MovieRow title="Sci-Fi Thrillers" movies={movies.filter(m => m.genres.includes('Sci-Fi'))} />
          <MovieRow title="Anime Universe" movies={movies.filter(m => m.genres.includes('Anime'))} />
          <MovieRow title="Romance & Comedy" movies={movies.filter(m => m.genres.includes('Romance') || m.genres.includes('Comedy'))} />

        </div>
      )}

    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div></div>}>
      <BrowseContent />
    </Suspense>
  );
}
