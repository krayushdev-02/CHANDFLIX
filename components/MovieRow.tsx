// Premium Movie Row Carousel for Chandflix
// Manages smooth touch/mouse scroll and sliding control arrows.

'use client';

import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from './MovieCard';
import { MovieOrShow } from '@/lib/mockData';

interface MovieRowProps {
  title: string;
  movies: MovieOrShow[];
}

export default function MovieRow({ title, movies }: MovieRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const checkScroll = () => {
    if (rowRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
      setShowLeftArrow(scrollLeft > 10);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    const el = rowRef.current;
    if (el) {
      el.addEventListener('scroll', checkScroll);
      // Run initially
      checkScroll();
      // Handle resizing
      window.addEventListener('resize', checkScroll);
    }
    return () => {
      if (el) el.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [movies]);

  const handleScroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { clientWidth, scrollLeft } = rowRef.current;
      const scrollOffset = direction === 'left' ? -clientWidth * 0.75 : clientWidth * 0.75;
      rowRef.current.scrollTo({
        left: scrollLeft + scrollOffset,
        behavior: 'smooth'
      });
    }
  };

  if (movies.length === 0) return null;

  return (
    <div className="space-y-2 md:space-y-4 px-4 md:px-12 relative group select-none">
      
      {/* Title */}
      <h2 className="text-white text-lg md:text-2xl font-bold tracking-tight hover:text-brand transition cursor-pointer">
        {title}
      </h2>

      {/* Row Container */}
      <div className="relative">
        
        {/* Left Arrow Button */}
        {showLeftArrow && (
          <button
            onClick={() => handleScroll('left')}
            className="absolute left-0 top-0 bottom-0 w-10 md:w-12 bg-black/60 hover:bg-black/85 flex items-center justify-center text-white z-20 cursor-pointer transition opacity-0 group-hover:opacity-100 rounded-r border-r border-white/5"
            aria-label="Scroll Left"
          >
            <ChevronLeft className="w-8 h-8 hover:scale-125 transition-transform duration-200" />
          </button>
        )}

        {/* Scrolling Cards */}
        <div
          ref={rowRef}
          onScroll={checkScroll}
          className="flex space-x-4 overflow-x-auto no-scrollbar scroll-smooth py-4 px-1"
        >
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>

        {/* Right Arrow Button */}
        {showRightArrow && (
          <button
            onClick={() => handleScroll('right')}
            className="absolute right-0 top-0 bottom-0 w-10 md:w-12 bg-black/60 hover:bg-black/85 flex items-center justify-center text-white z-20 cursor-pointer transition opacity-0 group-hover:opacity-100 rounded-l border-l border-white/5"
            aria-label="Scroll Right"
          >
            <ChevronRight className="w-8 h-8 hover:scale-125 transition-transform duration-200" />
          </button>
        )}

      </div>
    </div>
  );
}
