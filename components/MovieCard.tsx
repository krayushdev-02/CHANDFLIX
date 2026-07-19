// Premium Movie Card with Hover Zoom, Auto Trailer Playback, and Quick-Action Overlays.

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Play, Plus, Check, ThumbsUp, ChevronDown, Volume2, VolumeX, Star } from 'lucide-react';
import { MovieOrShow } from '@/lib/mockData';
import { useAppStore } from '@/store/useAppStore';
import { useAuth } from '@/hooks/useAuth';

interface MovieCardProps {
  movie: MovieOrShow;
}

export default function MovieCard({ movie }: MovieCardProps) {
  const router = useRouter();
  const { activeProfile } = useAuth();
  const { watchlist, toggleWatchlist, isMuted, setIsMuted } = useAppStore();
  const [isHovered, setIsHovered] = useState(false);
  const hoverTimer = useRef<NodeJS.Timeout | null>(null);
  const [shouldPlayVideo, setShouldPlayVideo] = useState(false);

  const isInWatchlist = watchlist.includes(movie.id);

  // Clean timer on unmount
  useEffect(() => {
    return () => {
      if (hoverTimer.current) clearTimeout(hoverTimer.current);
    };
  }, []);

  const handleMouseEnter = () => {
    setIsHovered(true);
    // Start video playback after 700ms hover delay (simulates Netflix)
    hoverTimer.current = setTimeout(() => {
      setShouldPlayVideo(true);
    }, 700);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setShouldPlayVideo(false);
    if (hoverTimer.current) {
      clearTimeout(hoverTimer.current);
    }
  };

  const handleWatchlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeProfile) {
      toggleWatchlist(activeProfile.id, movie.id);
    } else {
      router.push('/auth');
    }
  };

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/watch/${movie.id}`);
  };

  const handleInfoClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/movie/${movie.id}`);
  };

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleInfoClick}
      className="relative flex-none w-36 sm:w-48 h-56 sm:h-72 rounded-md overflow-visible bg-dark-card cursor-pointer transition-all duration-300 ease-out z-10 hover:z-30 hover:scale-115 hover:shadow-2xl"
    >
      {/* Poster Image */}
      <img
        src={movie.thumbnailUrl}
        alt={movie.title}
        className={`w-full h-full object-cover rounded-md transition duration-300 ${
          isHovered ? 'rounded-b-none' : ''
        }`}
      />

      {/* Expanded Hover Overlay card */}
      {isHovered && (
        <div className="absolute top-0 left-0 w-full bg-dark-card rounded-md shadow-2xl overflow-hidden animate-scale-up border border-white/10 z-40">
          
          {/* Video or Image preview header */}
          <div className="relative w-full h-28 sm:h-36 bg-black">
            {shouldPlayVideo && movie.trailerUrl ? (
              <video
                src={movie.trailerUrl}
                autoPlay
                loop
                muted={isMuted}
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <img
                src={movie.backdropUrl}
                alt={movie.title}
                className="w-full h-full object-cover"
              />
            )}

            {/* Muted toggle over video */}
            {shouldPlayVideo && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMuted(!isMuted);
                }}
                className="absolute right-2 bottom-2 bg-black/60 p-1.5 rounded-full hover:bg-black/80 border border-white/20 transition text-white"
              >
                {isMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
              </button>
            )}

            {/* Premium tag */}
            {movie.isPremium && (
              <span className="absolute top-2 left-2 bg-brand text-white font-bold text-[9px] uppercase px-1.5 py-0.5 rounded">
                PREMIUM
              </span>
            )}
          </div>

          {/* Details & Actions section */}
          <div className="p-3 space-y-2">
            
            {/* Quick Action Buttons */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <button
                  onClick={handlePlayClick}
                  className="bg-white text-black p-1.5 sm:p-2 rounded-full hover:bg-white/80 transition flex items-center justify-center shadow-md focus:outline-none"
                  aria-label="Play"
                >
                  <Play className="w-4 h-4 fill-current text-black" />
                </button>
                <button
                  onClick={handleWatchlistClick}
                  className="bg-dark-hover border border-white/30 text-white p-1.5 sm:p-2 rounded-full hover:border-white transition flex items-center justify-center focus:outline-none"
                  aria-label="Toggle Watchlist"
                >
                  {isInWatchlist ? <Check className="w-4 h-4 text-green-400" /> : <Plus className="w-4 h-4" />}
                </button>
                <button
                  className="bg-dark-hover border border-white/30 text-white p-1.5 sm:p-2 rounded-full hover:border-white transition flex items-center justify-center focus:outline-none"
                  aria-label="Like"
                >
                  <ThumbsUp className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={handleInfoClick}
                className="bg-dark-hover border border-white/30 text-white p-1.5 sm:p-2 rounded-full hover:border-white transition flex items-center justify-center focus:outline-none"
                aria-label="Show Details"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            {/* Match Rating & Year */}
            <div className="flex items-center space-x-2 text-[10px] sm:text-xs">
              <span className="text-green-400 font-bold">{movie.matchPercentage}% Match</span>
              <span className="text-gray-400">{movie.releaseYear}</span>
              <span className="border border-gray-500 text-gray-400 px-1 py-0.1 text-[9px] rounded font-semibold leading-none">
                {movie.ageRating}
              </span>
              {movie.category === 'tv_show' ? (
                <span className="text-gray-400">{movie.episodes?.length} Episodes</span>
              ) : (
                <span className="text-gray-400">{movie.duration}</span>
              )}
            </div>

            {/* Rating Stars */}
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-current text-yellow-400" />
              <span className="text-xs text-white font-bold">{movie.imdbRating}</span>
              <span className="text-[10px] text-gray-500">IMDb</span>
            </div>

            {/* Genre list */}
            <div className="flex flex-wrap gap-1">
              {movie.genres.map((g) => (
                <span key={g} className="text-[9px] text-gray-400 font-medium bg-white/5 px-1.5 py-0.5 rounded">
                  {g}
                </span>
              ))}
            </div>

          </div>

        </div>
      )}
    </div>
  );
}
