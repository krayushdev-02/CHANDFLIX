// Premium Movie Details Page for Chandflix.
// Handles Next.js 15 Dynamic Route params, actor lists, reviews CMS, and interactive TV episodes maps.

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Play, Plus, Check, Star, Heart, ArrowLeft, Send, Sparkles, AlertCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useAppStore } from '@/store/useAppStore';
import { localDb } from '@/lib/supabase';
import { MovieOrShow } from '@/lib/mockData';
import MovieCard from '@/components/MovieCard';

interface DetailsPageProps {
  params: Promise<{ id: string }>;
}

export default function MovieMovieDetailsPage({ params }: DetailsPageProps) {
  const router = useRouter();
  const resolvedParams = React.use(params);
  const movieId = resolvedParams.id;

  const { activeProfile, user } = useAuth();
  const { watchlist, toggleWatchlist, favorites, toggleFavorite } = useAppStore();

  const [movie, setMovie] = useState<MovieOrShow | null>(null);
  const [similarMovies, setSimilarMovies] = useState<MovieOrShow[]>([]);
  const [selectedSeason, setSelectedSeason] = useState(1);
  
  // Review inputs
  const [userRating, setUserRating] = useState(5);
  const [userComment, setUserComment] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    const fetchMovieData = () => {
      const data = localDb.getMovieById(movieId);
      if (data) {
        setMovie(data);
        
        // Fetch similar content (same genres, exclude current)
        const all = localDb.getMovies();
        const similar = all.filter(m => 
          m.id !== data.id && m.genres.some(g => data.genres.includes(g))
        ).slice(0, 6);
        setSimilarMovies(similar);
      } else {
        router.push('/browse');
      }
    };
    fetchMovieData();
  }, [movieId, reviewSuccess, router]);

  if (!movie) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div>
      </div>
    );
  }

  const isInWatchlist = watchlist.includes(movie.id);
  const isFavorited = favorites.includes(movie.id);

  const handleWatchlist = () => {
    if (activeProfile) {
      toggleWatchlist(activeProfile.id, movie.id);
    } else {
      router.push('/auth');
    }
  };

  const handleFavorite = () => {
    if (activeProfile) {
      toggleFavorite(activeProfile.id, movie.id);
    } else {
      router.push('/auth');
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProfile) {
      router.push('/auth');
      return;
    }
    if (userComment.trim()) {
      localDb.addReview(
        movie.id,
        activeProfile.name,
        activeProfile.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
        userRating,
        userComment
      );
      setUserComment('');
      setReviewSuccess(true);
      setTimeout(() => setReviewSuccess(false), 3000);
    }
  };

  // Generate automated AI review summary based on existing ratings/sentiment
  const getAISummary = () => {
    const rating = movie.imdbRating;
    if (rating >= 8.5) {
      return `Critics strongly praise "${movie.title}" as a breathtaking masterpiece, particularly highlighting its ground-breaking visual style, thematic complexity, and phenomenal pacing. Recommended for any fan of ${movie.genres.join('/')}.`;
    } else if (rating >= 7.5) {
      return `Audience reception is highly favorable. "${movie.title}" scores high marks for its engaging narrative and solid performances, though some reviewers note minor pacing issues in the middle chapters.`;
    } else {
      return `An entertaining, light-hearted watch. While it may not break new ground in the ${movie.genres.join('/')} genres, it is an accessible entry recommended for casual viewing sessions.`;
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pb-20 select-none">
      
      {/* Dynamic Cinematic Header Banner */}
      <div 
        className="relative h-[45vh] md:h-[60vh] bg-cover bg-center"
        style={{ backgroundImage: `linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.4) 70%, rgba(0,0,0,0.8) 100%), url('${movie.backdropUrl}')` }}
      >
        <button
          onClick={() => router.back()}
          className="absolute top-24 left-6 md:left-12 bg-black/60 hover:bg-black/90 p-2.5 rounded-full border border-white/20 transition z-20 text-white"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="absolute left-6 md:left-12 bottom-6 max-w-2xl space-y-4 z-10">
          <div className="flex flex-wrap gap-2">
            {movie.genres.map(g => (
              <span key={g} className="bg-white/10 backdrop-blur text-xs px-2.5 py-0.5 rounded font-medium border border-white/10">
                {g}
              </span>
            ))}
          </div>
          
          <h1 className="text-3xl md:text-6xl font-black tracking-tight">{movie.title}</h1>
          
          {/* Metadata Row */}
          <div className="flex items-center space-x-4 text-xs text-gray-300">
            <span className="text-green-400 font-bold">{movie.matchPercentage || 95}% Match</span>
            <span>{movie.releaseYear}</span>
            <span className="border border-white/30 px-1.5 py-0.25 text-[10px] rounded font-bold">{movie.ageRating}</span>
            <span>{movie.category === 'movie' ? movie.duration : `${movie.episodes?.length} Episodes`}</span>
            <div className="flex items-center space-x-1">
              <Star className="w-3.5 h-3.5 fill-current text-yellow-400" />
              <span className="font-bold text-white">{movie.imdbRating}</span>
            </div>
          </div>

          {/* Core Controls */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => router.push(`/watch/${movie.id}`)}
              className="bg-brand hover:bg-brand-hover text-white font-black px-8 py-3 rounded flex items-center gap-2 transition hover:scale-105 active:scale-95 shadow-lg shadow-brand/20 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current text-white" /> Watch Now
            </button>
            <button
              onClick={handleWatchlist}
              className="bg-zinc-800/80 border border-white/10 hover:border-white text-white p-3 rounded-full flex items-center justify-center transition active:scale-90"
              title="Add to Watchlist"
            >
              {isInWatchlist ? <Check className="w-5 h-5 text-green-400" /> : <Plus className="w-5 h-5" />}
            </button>
            <button
              onClick={handleFavorite}
              className="bg-zinc-800/80 border border-white/10 hover:border-white text-white p-3 rounded-full flex items-center justify-center transition active:scale-90"
              title="Favorite"
            >
              <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current text-brand' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-3 gap-10 mt-8">
        
        {/* Left 2 Columns: Description, Episodes, Cast */}
        <div className="lg:col-span-2 space-y-10">
          
          {/* Story line */}
          <div className="space-y-3">
            <h3 className="text-xl font-bold border-l-4 border-brand pl-3">Storyline</h3>
            <p className="text-gray-300 text-sm md:text-base leading-relaxed">
              {movie.longDescription || movie.description}
            </p>
            <p className="text-xs text-gray-500 pt-2">
              <span className="font-semibold text-gray-400">Language:</span> {movie.language} | <span className="font-semibold text-gray-400">Country:</span> {movie.country}
            </p>
          </div>

          {/* Episode List (TV Shows Only) */}
          {movie.category === 'tv_show' && movie.episodes && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-xl font-bold border-l-4 border-brand pl-3">Episodes</h3>
                
                {/* Season Dropdown */}
                <select
                  value={selectedSeason}
                  onChange={(e) => setSelectedSeason(Number(e.target.value))}
                  className="bg-zinc-900 border border-white/10 px-4 py-1.5 rounded text-sm text-gray-200 focus:outline-none"
                >
                  <option value={1}>Season 1</option>
                </select>
              </div>

              <div className="space-y-4">
                {movie.episodes
                  .filter(ep => ep.seasonNumber === selectedSeason)
                  .map((ep) => (
                    <div
                      key={ep.id}
                      onClick={() => router.push(`/watch/${movie.id}?episode=${ep.id}`)}
                      className="bg-zinc-900/40 hover:bg-zinc-900 border border-white/5 hover:border-white/20 p-4 rounded-lg flex flex-col md:flex-row gap-4 transition duration-300 cursor-pointer group"
                    >
                      <div className="relative w-full md:w-40 h-24 rounded overflow-hidden bg-black shrink-0">
                        <img src={ep.thumbnailUrl || movie.thumbnailUrl} alt={ep.title} className="w-full h-full object-cover group-hover:scale-105 transition" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                          <Play className="w-8 h-8 text-white fill-current" />
                        </div>
                        <span className="absolute bottom-1 right-1 bg-black/80 px-1 rounded text-[10px] font-semibold">{ep.duration}</span>
                      </div>
                      <div className="space-y-1.5">
                        <p className="font-bold text-sm text-white flex items-center justify-between">
                          <span>{ep.episodeNumber}. {ep.title}</span>
                        </p>
                        <p className="text-gray-400 text-xs leading-relaxed">{ep.description}</p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Cast Members list */}
          {movie.cast && movie.cast.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold border-l-4 border-brand pl-3">Cast & Crew</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {movie.cast.map((c) => (
                  <div key={c.name} className="bg-zinc-900/60 p-3 rounded-lg border border-white/5 flex items-center space-x-3">
                    <img src={c.avatarUrl} alt={c.name} className="w-10 h-10 rounded-full object-cover shrink-0 border border-white/10" />
                    <div className="truncate">
                      <p className="text-xs font-bold text-white truncate">{c.name}</p>
                      <p className="text-[10px] text-gray-500 truncate">{c.character}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Similar Recommended Movies */}
          {similarMovies.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold border-l-4 border-brand pl-3">More Like This</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {similarMovies.map((sim) => (
                  <MovieCard key={sim.id} movie={sim} />
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right 1 Column: AI analysis & reviews feed */}
        <div className="space-y-8">
          
          {/* Glassmorphic AI summary box */}
          <div className="bg-gradient-to-br from-brand/10 via-purple-950/10 to-black border border-brand/20 p-5 rounded-lg space-y-3 relative overflow-hidden glass">
            <div className="absolute -top-12 -right-12 w-24 h-24 bg-brand/10 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center space-x-2 text-brand font-black text-sm uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-brand fill-current animate-pulse" />
              <span>AI Review Summary</span>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed italic">
              "{getAISummary()}"
            </p>
          </div>

          {/* Interactive User Review CMS */}
          <div className="space-y-4 bg-zinc-900/40 border border-white/5 p-6 rounded-lg">
            <h4 className="text-sm font-black uppercase tracking-wider text-gray-300">Submit a Review</h4>
            
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-400">Rating:</span>
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setUserRating(num)}
                      className="focus:outline-none"
                    >
                      <Star className={`w-4 h-4 ${num <= userRating ? 'fill-current text-yellow-400' : 'text-gray-600'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <textarea
                  value={userComment}
                  onChange={(e) => setUserComment(e.target.value)}
                  placeholder="Share your thoughts about this movie..."
                  className="w-full bg-black/60 border border-white/10 px-3 py-2.5 rounded text-xs text-white focus:outline-none focus:border-brand h-20 resize-none"
                  required
                />
              </div>

              {reviewSuccess && (
                <p className="text-[10px] text-green-400 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Review submitted and added to DB!
                </p>
              )}

              <button
                type="submit"
                className="w-full bg-zinc-800 text-white font-bold py-2 rounded text-xs hover:bg-brand transition duration-200 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Post Review
              </button>
            </form>

            {/* Existing user reviews list */}
            <div className="border-t border-white/10 mt-6 pt-6 space-y-4">
              <h5 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Reviews ({movie.reviews?.length || 0})</h5>
              
              <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
                {movie.reviews && movie.reviews.length > 0 ? (
                  movie.reviews.map((rev) => (
                    <div key={rev.id} className="border-b border-white/5 pb-3 last:border-0">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center space-x-2">
                          <img src={rev.avatarUrl} alt={rev.profileName} className="w-6 h-6 rounded-full object-cover border border-white/10" />
                          <span className="text-xs font-bold text-gray-200">{rev.profileName}</span>
                        </div>
                        <div className="flex items-center space-x-0.5">
                          <Star className="w-3 h-3 fill-current text-yellow-400" />
                          <span className="text-xs font-bold text-white">{rev.rating}</span>
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 leading-relaxed pl-8 italic">
                        "{rev.comment}"
                      </p>
                      <span className="text-[9px] text-gray-600 block pl-8 mt-1">{rev.date}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-gray-600 italic">No reviews yet. Be the first to leave a rating!</p>
                )}
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
