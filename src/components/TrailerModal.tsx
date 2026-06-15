import { X, Play, Pause, Volume2, VolumeX, Maximize, Minimize, RotateCcw, RotateCw, Loader2, SkipForward, PictureInPicture2, Subtitles, Settings } from 'lucide-react';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useWatchProgress } from '@/hooks/useWatchProgress';
import { getCustomVideoUrl, getCompanyVideoUrl } from '@/lib/videoConfig';
import { getLockerData } from '@/lib/contentConfig';
import ContentLocker from '@/components/ContentLocker';

interface TrailerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  videoKey: string | null;
  title: string;
  contentId?: number;
  contentType?: 'movie' | 'tv';
  posterPath?: string | null;
  backdropPath?: string | null;
  duration?: number;
  episodeIndex?: number;
  isLocked?: boolean;
  onUnlock?: () => void;
  rank?: number;
  productionCompanies?: { id: number; name: string }[];
}

const TrailerModal = ({
  open, 
  onOpenChange, 
  videoKey, 
  title,
  contentId,
  contentType = 'movie',
  posterPath,
  backdropPath,
  duration = 120,
  episodeIndex = 0,
  isLocked = false,
  onUnlock,
  rank,
  productionCompanies
}: TrailerModalProps) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(80);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [progress, setProgress] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [isHoveringProgress, setIsHoveringProgress] = useState(false);
  const [hoverTime, setHoverTime] = useState(0);
  const [hoverPosition, setHoverPosition] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [videoDuration, setVideoDuration] = useState(duration * 60);
  const [showLocker, setShowLocker] = useState(false);
  const [lockerTriggered, setLockerTriggered] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const lockerTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const progressRef = useRef<HTMLDivElement>(null);
  const { updateProgress, getProgress } = useWatchProgress();

  // Check for custom MP4 video, fall back to company intro video
  const configVideoUrl = contentId ? getCustomVideoUrl(contentId, contentType, episodeIndex) : null;
  const companyVideoUrl = getCompanyVideoUrl(productionCompanies);
  const customVideoUrl = configVideoUrl || companyVideoUrl;
  const isCustomVideo = !!customVideoUrl;
  
  // Get locker delay directly from config LockerDurationinSeconds — use a ref to avoid stale closures
  const lockerDelaySeconds = getLockerData().LockerDurationinSeconds;
  const lockerDelayRef = useRef(lockerDelaySeconds);
  lockerDelayRef.current = lockerDelaySeconds;

  // Format time helper
  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '0:00';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const currentTime = isCustomVideo && videoRef.current ? videoRef.current.currentTime : (progress / 100) * videoDuration;

  useEffect(() => {
    if (open) {
      setIsPlaying(true);
      setIsLoading(true);
      setShowLocker(false);
      setLockerTriggered(false);
      if (contentId) {
        const savedProgress = getProgress(contentId, contentType);
        setProgress(savedProgress || 0);
      } else {
        setProgress(0);
      }
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      if (lockerTimeoutRef.current) {
        clearTimeout(lockerTimeoutRef.current);
      }
    }
    return () => {
      document.body.style.overflow = '';
      if (lockerTimeoutRef.current) {
        clearTimeout(lockerTimeoutRef.current);
      }
    };
  }, [open, contentId, contentType]);
  
  // Separate effect for locker timer - always triggers for custom videos
  useEffect(() => {
    if (!open || !isCustomVideo || lockerTriggered) return;
    
    const delayMs = lockerDelayRef.current * 1000;
    lockerTimeoutRef.current = setTimeout(() => {
      console.log('Locker timer triggered after', lockerDelayRef.current, 'seconds');
      setShowLocker(true);
      setLockerTriggered(true);
      setIsPlaying(false);
      if (videoRef.current) {
        videoRef.current.pause();
      }
    }, delayMs);
    
    return () => {
      if (lockerTimeoutRef.current) {
        clearTimeout(lockerTimeoutRef.current);
      }
    };
  }, [open, isCustomVideo, lockerTriggered]);
  
  // Handle locker unlock
  const handleLockerUnlock = useCallback(() => {
    setShowLocker(false);
    setIsPlaying(true);
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
    onUnlock?.();
  }, [onUnlock]);
  
  const handleLockerClose = useCallback(() => {
    setShowLocker(false);
    onOpenChange(false);
  }, [onOpenChange]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!open) return;
      
      switch (e.key) {
        case 'Escape':
          onOpenChange(false);
          break;
        case ' ':
        case 'k':
          e.preventDefault();
          setIsPlaying(p => !p);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          skip(-10);
          break;
        case 'ArrowRight':
          e.preventDefault();
          skip(10);
          break;
        case 'ArrowUp':
          e.preventDefault();
          setVolume(v => Math.min(100, v + 10));
          setIsMuted(false);
          break;
        case 'ArrowDown':
          e.preventDefault();
          setVolume(v => Math.max(0, v - 10));
          break;
        case 'm':
          setIsMuted(m => !m);
          break;
        case 'f':
          toggleFullscreen();
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);

  const handleInteraction = useCallback(() => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 2500);
  }, [isPlaying]);

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener('mousemove', handleInteraction);
      container.addEventListener('touchstart', handleInteraction);
      return () => {
        container.removeEventListener('mousemove', handleInteraction);
        container.removeEventListener('touchstart', handleInteraction);
      };
    }
  }, [isPlaying, handleInteraction]);

  // Handle MP4 video events
  useEffect(() => {
    if (!isCustomVideo || !videoRef.current) return;
    
    const video = videoRef.current;
    
    const handleTimeUpdate = () => {
      if (video.duration) {
        const newProgress = (video.currentTime / video.duration) * 100;
        setProgress(newProgress);
        
        if (contentId && newProgress > 0 && newProgress < 100) {
          updateProgress({
            id: contentId,
            type: contentType,
            title,
            poster_path: posterPath || null,
            backdrop_path: backdropPath || null,
            progress: newProgress,
            duration: video.duration
          });
        }
      }
    };

    const handleProgress = () => {
      if (video.buffered.length > 0 && video.duration) {
        setBuffered((video.buffered.end(video.buffered.length - 1) / video.duration) * 100);
      }
    };

    const handleLoadedMetadata = () => {
      setVideoDuration(video.duration);
      setIsLoading(false);
    };

    const handleWaiting = () => setIsLoading(true);
    const handlePlaying = () => setIsLoading(false);
    const handleCanPlay = () => setIsLoading(false);
    
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('progress', handleProgress);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('playing', handlePlaying);
    video.addEventListener('canplay', handleCanPlay);
    
    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('progress', handleProgress);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('canplay', handleCanPlay);
    };
  }, [isCustomVideo, contentId, contentType, title, posterPath, backdropPath]);

  // Handle MP4 video play/pause
  useEffect(() => {
    if (!isCustomVideo || !videoRef.current) return;
    
    if (isPlaying) {
      videoRef.current.play().catch(() => setIsPlaying(false));
    } else {
      videoRef.current.pause();
    }
  }, [isPlaying, isCustomVideo]);

  // Handle MP4 video volume/mute
  useEffect(() => {
    if (!isCustomVideo || !videoRef.current) return;
    
    videoRef.current.volume = volume / 100;
    videoRef.current.muted = isMuted;
  }, [volume, isMuted, isCustomVideo]);

  // Handle MP4 playback speed
  useEffect(() => {
    if (!isCustomVideo || !videoRef.current) return;
    
    videoRef.current.playbackRate = playbackSpeed;
  }, [playbackSpeed, isCustomVideo]);

  // Simulate progress for YouTube
  useEffect(() => {
    if (isCustomVideo) return;
    
    if (isPlaying && open) {
      setIsLoading(false);
      const interval = setInterval(() => {
        setProgress(prev => {
          const increment = 0.5 * playbackSpeed;
          const newProgress = prev >= 100 ? 100 : prev + increment;
          if (contentId && newProgress > 0 && newProgress < 100) {
            updateProgress({
              id: contentId,
              type: contentType,
              title,
              poster_path: posterPath || null,
              backdrop_path: backdropPath || null,
              progress: newProgress,
              duration: duration * 60
            });
          }
          return newProgress;
        });
        setBuffered(prev => Math.min(100, prev + 0.5));
      }, 500);
      return () => clearInterval(interval);
    }
  }, [isPlaying, open, contentId, contentType, title, posterPath, backdropPath, duration, playbackSpeed, isCustomVideo]);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current) return;
    
    // Trigger locker for custom videos if not yet triggered
    if (isCustomVideo && !lockerTriggered) {
      setShowLocker(true);
      setLockerTriggered(true);
      setIsPlaying(false);
      if (videoRef.current) videoRef.current.pause();
      return;
    }
    
    const rect = progressRef.current.getBoundingClientRect();
    const percent = ((e.clientX - rect.left) / rect.width) * 100;
    const newProgress = Math.max(0, Math.min(100, percent));
    setProgress(newProgress);
    
    if (isCustomVideo && videoRef.current) {
      videoRef.current.currentTime = (newProgress / 100) * videoRef.current.duration;
    }
  };

  const handleProgressHover = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const percent = ((e.clientX - rect.left) / rect.width) * 100;
    const time = (percent / 100) * videoDuration;
    setHoverTime(time);
    setHoverPosition(e.clientX - rect.left);
  };

  const skip = (seconds: number) => {
    if (isCustomVideo && videoRef.current) {
      videoRef.current.currentTime = Math.max(0, Math.min(videoRef.current.duration, videoRef.current.currentTime + seconds));
    } else {
      const skipPercent = (seconds / videoDuration) * 100;
      setProgress(p => Math.max(0, Math.min(100, p + skipPercent)));
    }
  };

  if ((!videoKey && !customVideoUrl) || !open) return null;

  return (
    <div 
      className="fixed inset-0 z-50 bg-black"
      style={{ animation: 'fadeIn 0.2s ease-out' }}
    >
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from { transform: scale(0.9); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
      
      <div 
        ref={containerRef}
        className="relative w-full h-full"
        onClick={handleInteraction}
        style={{ cursor: showControls ? 'default' : 'none' }}
      >
        {/* Video */}
        <div className="absolute inset-0 flex items-center justify-center bg-black">
          {isCustomVideo ? (
            <video
              ref={videoRef}
              src={customVideoUrl!}
              autoPlay
              playsInline
              preload="auto"
              muted={isMuted}
              poster={undefined}
              className="w-full h-full object-contain"
              onError={() => setVideoError('Video unavailable')}
              onLoadedData={() => setVideoError(null)}
            />
          ) : (
            <iframe
              src={`https://www.youtube.com/embed/${videoKey}?autoplay=1&rel=0&controls=0&showinfo=0&modestbranding=1&playsinline=1${isMuted ? '&mute=1' : ''}`}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          )}
          
          {/* Loading Spinner */}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <Loader2 className="w-12 h-12 text-white animate-spin" />
            </div>
          )}
          
          {/* Error State */}
          {videoError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80">
              <p className="text-white/40 text-sm mb-2">Unable to play video</p>
              <p className="text-white/20 text-xs">{videoError}</p>
            </div>
          )}
        </div>

        {/* Minimal Gradient Overlay */}
        <div 
          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
          style={{ opacity: showControls ? 1 : 0 }}
        >
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/60 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        </div>

        {/* Close Button - Top Right */}
        <button
          onClick={(e) => { e.stopPropagation(); onOpenChange(false); }}
          className={`absolute top-4 right-4 md:top-6 md:right-6 z-10 w-10 h-10 rounded-full bg-white/10 backdrop-blur-xl flex items-center justify-center text-white/80 hover:text-white hover:bg-white/20 transition-all duration-200 ${showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          style={{ animation: showControls ? 'scaleIn 0.2s ease-out' : undefined }}
        >
          <X className="w-5 h-5" strokeWidth={2} />
        </button>

        {/* Title & Rank - Top Left */}
        <div 
          className={`absolute top-4 left-4 md:top-6 md:left-6 transition-all duration-300 flex items-end gap-3 ${showControls ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}
        >
          {rank && rank <= 10 && (
            <div className="flex items-end gap-1">
              <span
                className="text-[72px] md:text-[96px] font-display font-black leading-[0.75] select-none"
                style={{
                  WebkitTextStroke: '2px rgba(255,255,255,0.6)',
                  WebkitTextFillColor: 'transparent',
                  filter: 'drop-shadow(0 0 20px rgba(255,255,255,0.15))',
                }}
              >
                {rank}
              </span>
            </div>
          )}
          <div className="mb-1">
            <p className="text-white/50 text-[10px] uppercase tracking-[0.2em] font-medium mb-1">
              {rank ? `#${rank} in Top 10` : 'Now Playing'}
            </p>
            <h2 className="text-white text-lg md:text-xl font-semibold tracking-tight">{title}</h2>
          </div>
        </div>

        {/* Center Play/Pause Toggle */}
        <div 
          className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 pointer-events-none ${showControls || !isPlaying ? 'opacity-100' : 'opacity-0'}`}
        >
          <button
            onClick={(e) => { e.stopPropagation(); setIsPlaying(p => !p); }}
            onTouchEnd={(e) => { e.preventDefault(); e.stopPropagation(); setIsPlaying(p => !p); }}
            className="pointer-events-auto relative w-20 h-20 md:w-24 md:h-24 rounded-full bg-white/10 backdrop-blur-2xl flex items-center justify-center text-white hover:bg-white/20 active:bg-white/30 hover:scale-105 active:scale-90 transition-all duration-150 border border-white/10 hover:border-white/25 shadow-[0_0_40px_rgba(255,255,255,0.08)] hover:shadow-[0_0_60px_rgba(255,255,255,0.15)] select-none touch-manipulation"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            <span className="absolute inset-0 rounded-full animate-ping bg-white/5 pointer-events-none" style={{ animationDuration: '2s', animationIterationCount: isPlaying ? '0' : 'infinite' }} />
            {isPlaying ? (
              <Pause className="w-8 h-8 md:w-10 md:h-10 drop-shadow-lg" fill="white" strokeWidth={0} />
            ) : (
              <Play className="w-8 h-8 md:w-10 md:h-10 ml-1 drop-shadow-lg" fill="white" strokeWidth={0} />
            )}
          </button>
        </div>

        {/* Bottom Controls */}
        <div 
          className={`absolute bottom-0 left-0 right-0 z-10 transition-all duration-300 ${showControls ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}
          style={{ animation: showControls ? 'slideUp 0.25s ease-out' : undefined }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Progress Bar + Time */}
          <div className="px-4 md:px-6">
            <div className="flex items-center gap-3">
              <div 
                ref={progressRef}
                className="relative flex-1 h-8 flex items-center cursor-pointer group"
                onClick={(e) => { e.stopPropagation(); handleProgressClick(e); }}
                onMouseEnter={() => setIsHoveringProgress(true)}
                onMouseLeave={() => setIsHoveringProgress(false)}
                onMouseMove={handleProgressHover}
              >
                {/* Track */}
                <div className={`absolute left-0 right-0 h-1 bg-white/30 overflow-hidden transition-all duration-150 ${isHoveringProgress ? 'h-1.5' : ''}`}>
                  {/* Buffered */}
                  <div 
                    className="absolute h-full bg-white/40"
                    style={{ width: `${buffered}%`, transition: 'width 0.3s ease-out' }}
                  />
                  {/* Progress - red like reference */}
                  <div 
                    className="absolute h-full bg-red-600"
                    style={{ width: `${progress}%`, transition: 'width 0.1s linear' }}
                  />
                </div>
                
                {/* Scrubber */}
                <div 
                  className={`absolute w-3.5 h-3.5 bg-red-600 rounded-full shadow-lg transition-all duration-150 ${isHoveringProgress ? 'scale-100' : 'scale-0'}`}
                  style={{ left: `calc(${progress}% - 7px)` }}
                />
                
                {/* Time Preview */}
                {isHoveringProgress && (
                  <div 
                    className="absolute -top-8 px-2 py-1 bg-black/90 rounded text-white text-xs font-mono"
                    style={{ left: `${hoverPosition}px`, transform: 'translateX(-50%)' }}
                  >
                    {formatTime(hoverTime)}
                  </div>
                )}
              </div>
              {/* Remaining time */}
              <span className="text-white/70 text-xs font-mono whitespace-nowrap">
                {formatTime(videoDuration - currentTime)}
              </span>
            </div>
          </div>

          {/* Controls Row */}
          <div className="flex items-center justify-between px-2 md:px-4 pb-3 md:pb-5 pt-1">
            {/* Left Controls */}
            <div className="flex items-center gap-0.5 md:gap-1">
              {/* Play/Pause */}
              <button
                onClick={(e) => { e.stopPropagation(); setIsPlaying(p => !p); }}
                onTouchEnd={(e) => { e.preventDefault(); e.stopPropagation(); setIsPlaying(p => !p); }}
                className="w-10 h-10 flex items-center justify-center text-white hover:text-white/80 active:scale-90 transition-all duration-150 rounded-full hover:bg-white/10 active:bg-white/20 select-none touch-manipulation"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6" fill="currentColor" strokeWidth={0} />
                ) : (
                  <Play className="w-6 h-6 ml-0.5" fill="currentColor" strokeWidth={0} />
                )}
              </button>

              {/* Skip Back 10 */}
              <button
                onClick={(e) => { e.stopPropagation(); skip(-10); }}
                className="w-10 h-10 flex items-center justify-center text-white hover:text-white/80 transition-all"
                title="Rewind 10s"
              >
                <RotateCcw className="w-5 h-5" />
              </button>

              {/* Skip Forward 10 */}
              <button
                onClick={(e) => { e.stopPropagation(); skip(10); }}
                className="w-10 h-10 flex items-center justify-center text-white hover:text-white/80 transition-all"
                title="Forward 10s"
              >
                <RotateCw className="w-5 h-5" />
              </button>

              {/* Volume */}
              <div className="flex items-center group/vol">
                <button
                  onClick={(e) => { e.stopPropagation(); setIsMuted(!isMuted); }}
                  className="w-10 h-10 flex items-center justify-center text-white hover:text-white/80 transition-all"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-5 h-5" />
                  ) : (
                    <Volume2 className="w-5 h-5" />
                  )}
                </button>
                <div className="w-0 overflow-hidden group-hover/vol:w-20 transition-all duration-200">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={isMuted ? 0 : volume}
                    onChange={(e) => {
                      setVolume(Number(e.target.value));
                      if (Number(e.target.value) > 0) setIsMuted(false);
                    }}
                    className="w-16 ml-1 h-1 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-lg"
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              </div>
            </div>

            {/* Center Title */}
            <div className="absolute left-1/2 -translate-x-1/2 hidden sm:block">
              <span className="text-white text-sm font-medium tracking-wide">{title}</span>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-0.5 md:gap-1">
              {/* Next Episode */}
              <button
                onClick={(e) => { e.stopPropagation(); }}
                className="w-10 h-10 flex items-center justify-center text-white hover:text-white/80 transition-all"
                title="Next episode"
              >
                <SkipForward className="w-5 h-5" />
              </button>

              {/* PiP */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (videoRef.current && document.pictureInPictureEnabled) {
                    if (document.pictureInPictureElement) {
                      document.exitPictureInPicture().catch(() => {});
                    } else {
                      videoRef.current.requestPictureInPicture().catch(() => {});
                    }
                  }
                }}
                className="w-10 h-10 flex items-center justify-center text-white hover:text-white/80 transition-all hidden sm:flex"
                title="Picture in Picture"
              >
                <PictureInPicture2 className="w-5 h-5" />
              </button>

              {/* Subtitles placeholder */}
              <button
                onClick={(e) => { e.stopPropagation(); }}
                className="w-10 h-10 flex items-center justify-center text-white hover:text-white/80 transition-all hidden sm:flex"
                title="Subtitles"
              >
                <Subtitles className="w-5 h-5" />
              </button>

              {/* Settings (Speed) */}
              <button
                onClick={(e) => { 
                  e.stopPropagation(); 
                  const speeds = [0.5, 1, 1.25, 1.5, 2];
                  const idx = speeds.indexOf(playbackSpeed);
                  setPlaybackSpeed(speeds[(idx + 1) % speeds.length]);
                }}
                className="w-10 h-10 flex items-center justify-center text-white hover:text-white/80 transition-all"
                title={`Speed: ${playbackSpeed}x`}
              >
                <Settings className="w-5 h-5" />
              </button>

              {/* Fullscreen */}
              <button
                onClick={(e) => { e.stopPropagation(); toggleFullscreen(); }}
                className="w-10 h-10 flex items-center justify-center text-white hover:text-white/80 transition-all"
              >
                {isFullscreen ? (
                  <Minimize className="w-5 h-5" />
                ) : (
                  <Maximize className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Content Locker Overlay */}
      {showLocker && (
        <ContentLocker 
          onUnlock={handleLockerUnlock}
          onClose={handleLockerClose}
          title={title}
          posterPath={posterPath}
        />
      )}
    </div>
  );
};

export default TrailerModal;
