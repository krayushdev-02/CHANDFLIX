// Cinematic Netflix-inspired Player for Chandflix.
// Integrates ReactPlayer, skip-intro triggers, audio/subtitle selectors, auto-next timer, and watch history db syncer.

'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import ReactPlayer from 'react-player';
const Player = ReactPlayer as any;
import { 
  ArrowLeft, Play, Pause, RotateCcw, RotateCw, Volume2, VolumeX, 
  Maximize, Minimize, Settings, FastForward, Subtitles, HelpCircle 
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { localDb } from '@/lib/supabase';
import { MovieOrShow, Episode } from '@/lib/mockData';

interface WatchPageProps {
  params: Promise<{ id: string }>;
}

function WatchPlayerContent({ params }: WatchPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resolvedParams = React.use(params);
  const movieId = resolvedParams.id;
  const episodeId = searchParams.get('episode');

  const { activeProfile } = useAuth();
  const playerRef = useRef<any>(null);
  
  // Content State
  const [movie, setMovie] = useState<MovieOrShow | null>(null);
  const [activeEpisode, setActiveEpisode] = useState<Episode | null>(null);
  const [videoUrl, setVideoUrl] = useState('');
  
  // Playback Control States
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // Custom Controls Overlay visibility
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Skip Intro / Next Episode Overlays
  const [showSkipIntro, setShowSkipIntro] = useState(false);
  const [showNextCountdown, setShowNextCountdown] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Subtitles & Audio selections
  const [selectedSub, setSelectedSub] = useState('Off');
  const [selectedAudio, setSelectedAudio] = useState('Original (English)');
  const [showSettingsDropdown, setShowSettingsDropdown] = useState(false);

  // Subtitles content mapping (simulated translate engine)
  const [activeSubtitleText, setActiveSubtitleText] = useState('');

  // Subtitle script
  const SUBTITLE_TRACKS: Record<string, Array<{ t: number; txt: string }>> = {
    'English': [
      { t: 5, txt: "[Space Station Echoing Sounds]" },
      { t: 12, txt: "Commander, telemetry indicators look stable." },
      { t: 18, txt: "We are approaching the gravitational threshold." },
      { t: 24, txt: "Remember, time behaves differently inside this rift." },
      { t: 30, txt: "Initiating entry in five seconds." },
      { t: 36, txt: "Hold onto your seats!" },
      { t: 50, txt: "We're through. Look at those stars..." }
    ],
    'Español': [
      { t: 5, txt: "[Sonidos de la estación espacial]" },
      { t: 12, txt: "Comandante, la telemetría parece estable." },
      { t: 18, txt: "Nos acercamos al umbral gravitacional." },
      { t: 24, txt: "Recuerda, el tiempo se comporta diferente en esta grieta." },
      { t: 30, txt: "Iniciando entrada en cinco segundos." },
      { t: 36, txt: "¡Sujétense todos!" },
      { t: 50, txt: "Hemos pasado. Mira esas estrellas..." }
    ],
    'Français': [
      { t: 5, txt: "[Échos sonores de la station spatiale]" },
      { t: 12, txt: "Commandant, la télémétrie semble stable." },
      { t: 18, txt: "Nous approchons du seuil gravitationnel." },
      { t: 24, txt: "N'oubliez pas, le temps s'écoule différemment ici." },
      { t: 30, txt: "Début de la pénétration dans cinq secondes." },
      { t: 36, txt: "Accrochez-vous !" },
      { t: 50, txt: "Nous y sommes. Regardez ces étoiles..." }
    ],
    'हिन्दी': [
      { t: 5, txt: "[अंतरिक्ष स्टेशन की गूंजती आवाजें]" },
      { t: 12, txt: "कमांडर, टेलीमेट्री संकेतक स्थिर दिख रहे हैं।" },
      { t: 18, txt: "हम गुरुत्वाकर्षण सीमा के करीब पहुंच रहे हैं।" },
      { t: 24, txt: "याद रखें, इस दरार के अंदर समय अलग तरह से व्यवहार करता है।" },
      { t: 30, txt: "पांच सेकंड में प्रवेश शुरू कर रहे हैं।" },
      { t: 36, txt: "अपनी सीट बेल्ट बांध लें!" },
      { t: 50, txt: "हम पार कर चुके हैं। उन सितारों को देखो..." }
    ]
  };

  useEffect(() => {
    const movieData = localDb.getMovieById(movieId);
    if (movieData) {
      setMovie(movieData);
      
      if (movieData.category === 'tv_show' && movieData.episodes) {
        // Fetch active episode
        const currentEp = movieData.episodes.find(e => e.id === episodeId) || movieData.episodes[0];
        setActiveEpisode(currentEp);
        setVideoUrl(currentEp.videoUrl);
      } else {
        setVideoUrl(movieData.videoUrl || '');
      }
    } else {
      router.push('/browse');
    }
  }, [movieId, episodeId, router]);

  // Sync viewing progress to database every 3 seconds
  useEffect(() => {
    if (!activeProfile || !duration || currentTime === 0) return;
    const interval = setInterval(() => {
      localDb.updateWatchHistory(
        activeProfile.id,
        activeEpisode ? activeEpisode.id : movieId,
        activeEpisode ? 'episode' : 'movie',
        Math.round(currentTime),
        Math.round(duration)
      );
    }, 3000);
    return () => clearInterval(interval);
  }, [currentTime, duration, movieId, activeEpisode, activeProfile]);

  // Subtitle synchronizer logic
  useEffect(() => {
    if (selectedSub === 'Off' || !SUBTITLE_TRACKS[selectedSub]) {
      setActiveSubtitleText('');
      return;
    }
    const tracks = SUBTITLE_TRACKS[selectedSub];
    const currentSub = tracks.find((track, index) => {
      const nextTrack = tracks[index + 1];
      return currentTime >= track.t && (!nextTrack || currentTime < nextTrack.t);
    });
    setActiveSubtitleText(currentSub ? currentSub.txt : '');
  }, [currentTime, selectedSub]);

  // Auto-hide controls overlay on mouse inactivity
  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 4000);
  };

  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [isPlaying]);

  // Skip Intro logic: show skip button between 10s and 45s
  useEffect(() => {
    if (currentTime >= 10 && currentTime <= 45) {
      setShowSkipIntro(true);
    } else {
      setShowSkipIntro(false);
    }
  }, [currentTime]);

  // Next Episode Countdown Trigger (when 5 seconds remaining)
  useEffect(() => {
    if (!duration) return;
    const remaining = duration - currentTime;
    if (movie?.category === 'tv_show' && remaining <= 8 && remaining > 0) {
      if (!showNextCountdown) {
        setShowNextCountdown(true);
        setCountdown(5);
      }
    } else {
      setShowNextCountdown(false);
    }
  }, [currentTime, duration, movie]);

  // Countdown timer sequence
  useEffect(() => {
    if (showNextCountdown && countdown > 0) {
      const t = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(t);
    } else if (showNextCountdown && countdown === 0) {
      handleNextEpisode();
    }
  }, [showNextCountdown, countdown]);

  const handleNextEpisode = () => {
    if (movie?.episodes && activeEpisode) {
      const nextEpIndex = movie.episodes.findIndex(e => e.id === activeEpisode.id) + 1;
      if (nextEpIndex < movie.episodes.length) {
        const nextEp = movie.episodes[nextEpIndex];
        setShowNextCountdown(false);
        router.push(`/watch/${movie.id}?episode=${nextEp.id}`);
      } else {
        router.push(`/movie/${movie.id}`);
      }
    }
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleSkipBack = () => {
    if (playerRef.current) {
      playerRef.current.seekTo(Math.max(0, currentTime - 10));
    }
  };

  const handleSkipForward = () => {
    if (playerRef.current) {
      playerRef.current.seekTo(Math.min(duration, currentTime + 10));
    }
  };

  const handleProgress = (state: { playedSeconds: number }) => {
    setCurrentTime(state.playedSeconds);
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (playerRef.current) {
      playerRef.current.seekTo(time);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    setIsMuted(vol === 0);
  };

  const toggleFullscreen = () => {
    const el = document.documentElement;
    if (!isFullscreen) {
      if (el.requestFullscreen) el.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleSkipIntroClick = () => {
    if (playerRef.current) {
      playerRef.current.seekTo(46);
      setShowSkipIntro(false);
    }
  };

  const formatTime = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = Math.floor(sec % 60);
    return `${h > 0 ? h + ':' : ''}${m < 10 && h > 0 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
  };

  if (!videoUrl) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div>
      </div>
    );
  }

  return (
    <div 
      onMouseMove={handleMouseMove}
      className="min-h-screen bg-black text-white relative flex flex-col items-center justify-center overflow-hidden"
    >
      
      {/* Immersive Video Component */}
      <Player
        ref={playerRef}
        url={videoUrl}
        playing={isPlaying}
        volume={volume}
        muted={isMuted}
        playbackRate={playbackRate}
        onProgress={handleProgress as any}
        onDuration={((d: any) => setDuration(d)) as any}
        width="100%"
        height="100%"
        className="absolute top-0 left-0"
        style={{ pointerEvents: 'none' }}
      />

      {/* Subtitles Overlay */}
      {selectedSub !== 'Off' && activeSubtitleText && (
        <div className="absolute bottom-24 bg-black/75 px-6 py-2.5 rounded border border-white/10 text-center text-sm md:text-xl font-medium tracking-wide max-w-xl md:max-w-2xl text-yellow-300 drop-shadow-md z-40">
          {activeSubtitleText}
        </div>
      )}

      {/* Skip Intro Button */}
      {showSkipIntro && (
        <button
          onClick={handleSkipIntroClick}
          className="absolute right-6 bottom-28 bg-black/85 hover:bg-black text-white font-bold px-6 py-3 rounded border border-white/20 hover:scale-105 active:scale-95 transition duration-200 flex items-center gap-1.5 shadow-2xl tracking-widest text-xs uppercase z-40"
        >
          <FastForward className="w-4 h-4" /> Skip Intro
        </button>
      )}

      {/* Next Episode Countdown card */}
      {showNextCountdown && (
        <div className="absolute right-6 bottom-28 bg-zinc-900/95 border border-white/10 p-5 rounded-lg w-72 shadow-2xl glass animate-slide-up z-40">
          <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Next Episode In</p>
          <p className="text-2xl font-black text-white my-1">{countdown}s</p>
          <div className="border-t border-white/5 my-2 pt-2 flex items-center gap-3">
            <button
              onClick={handleNextEpisode}
              className="bg-white text-black font-bold px-4 py-1.5 rounded text-xs hover:bg-zinc-200 transition"
            >
              Play Now
            </button>
            <button
              onClick={() => setShowNextCountdown(false)}
              className="text-xs text-gray-400 hover:text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Dynamic Cinematic Controls Layer */}
      {showControls && (
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/60 flex flex-col justify-between p-6 z-30 animate-fade-in">
          
          {/* Upper Bar: Back & Title */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.back()}
              className="bg-white/10 hover:bg-white/20 p-2.5 rounded-full border border-white/10 text-white transition active:scale-90"
              aria-label="Exit Player"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="truncate">
              <h2 className="text-lg font-black tracking-tight">{movie?.title}</h2>
              {activeEpisode && (
                <p className="text-xs text-gray-400">Season {activeEpisode.seasonNumber} Episode {activeEpisode.episodeNumber}: {activeEpisode.title}</p>
              )}
            </div>
          </div>

          {/* Center Play Button Overlay */}
          <div className="mx-auto flex items-center justify-center">
            <button
              onClick={handlePlayPause}
              className="bg-black/60 hover:bg-black/85 text-white p-6 rounded-full border border-white/10 hover:scale-105 active:scale-90 transition duration-300 shadow-2xl"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="w-10 h-10 fill-current" /> : <Play className="w-10 h-10 fill-current ml-1" />}
            </button>
          </div>

          {/* Lower Controls: Scrubber & Buttons */}
          <div className="space-y-4">
            
            {/* Scrubber slider */}
            <div className="flex items-center space-x-4">
              <span className="text-xs font-semibold text-gray-300">{formatTime(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.1}
                value={currentTime}
                onChange={handleSeekChange}
                className="flex-1 h-1.5 rounded-lg appearance-none cursor-pointer bg-zinc-800 accent-brand focus:outline-none"
              />
              <span className="text-xs font-semibold text-gray-300">-{formatTime(duration - currentTime)}</span>
            </div>

            {/* Buttons list */}
            <div className="flex items-center justify-between">
              
              {/* Left group */}
              <div className="flex items-center space-x-6">
                <button onClick={handlePlayPause} className="hover:text-brand transition">{isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}</button>
                <button onClick={handleSkipBack} className="hover:text-brand transition" title="Skip Back 10s"><RotateCcw className="w-5 h-5" /></button>
                <button onClick={handleSkipForward} className="hover:text-brand transition" title="Skip Forward 10s"><RotateCw className="w-5 h-5" /></button>
                
                {/* Volume slider */}
                <div className="flex items-center space-x-2 group">
                  <button onClick={() => setIsMuted(!isMuted)} className="hover:text-brand transition">
                    {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className="w-0 group-hover:w-20 transition-all duration-300 h-1 rounded appearance-none cursor-pointer bg-zinc-800 accent-brand"
                  />
                </div>
              </div>

              {/* Right group */}
              <div className="flex items-center space-x-6 relative">
                
                {/* Settings popup */}
                <button
                  onClick={() => setShowSettingsDropdown(!showSettingsDropdown)}
                  className="hover:text-brand transition relative"
                  title="Audio and Subtitles"
                >
                  <Subtitles className="w-5 h-5" />
                </button>

                {showSettingsDropdown && (
                  <div className="absolute right-0 bottom-10 w-64 bg-zinc-955/95 border border-white/10 rounded-lg p-4 shadow-2xl glass text-xs space-y-4 animate-scale-up z-50">
                    <div className="space-y-1.5">
                      <p className="font-bold text-gray-400 uppercase tracking-widest">Language Audio</p>
                      {['Original (English)', 'Español (Latino)', 'Français', 'हिन्दी (Dubbed)'].map((aud) => (
                        <button
                          key={aud}
                          onClick={() => setSelectedAudio(aud)}
                          className={`w-full text-left px-2 py-1 hover:bg-white/5 rounded ${selectedAudio === aud ? 'text-brand font-bold' : 'text-gray-300'}`}
                        >
                          {aud}
                        </button>
                      ))}
                    </div>
                    <div className="border-t border-white/10 pt-2 space-y-1.5">
                      <p className="font-bold text-gray-400 uppercase tracking-widest">Subtitles (AI Translate)</p>
                      {['Off', 'English', 'Español', 'Français', 'हिन्दी'].map((sub) => (
                        <button
                          key={sub}
                          onClick={() => {
                            setSelectedSub(sub);
                            setShowSettingsDropdown(false);
                          }}
                          className={`w-full text-left px-2 py-1 hover:bg-white/5 rounded ${selectedSub === sub ? 'text-brand font-bold' : 'text-gray-300'}`}
                        >
                          {sub}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Playback speed toggle */}
                <button
                  onClick={() => {
                    const rates = [1.0, 1.25, 1.5, 2.0, 0.75];
                    const next = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
                    setPlaybackRate(next);
                  }}
                  className="text-xs font-bold bg-zinc-800 border border-white/10 px-2 py-1 rounded hover:bg-zinc-700 transition"
                  title="Playback Speed"
                >
                  {playbackRate}x
                </button>

                <button onClick={toggleFullscreen} className="hover:text-brand transition">
                  {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
                </button>
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default function WatchPlayerPage({ params }: WatchPageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand"></div></div>}>
      <WatchPlayerContent params={params} />
    </Suspense>
  );
}
