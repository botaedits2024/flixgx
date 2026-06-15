import { useState, useEffect, useCallback } from 'react';
import { Volume2, VolumeX, Play, Pause, Expand } from 'lucide-react';

interface BackgroundTrailerProps {
  trailerKey: string | null;
  /** Delay in ms before showing the video (allows backdrop image to load first) */
  delay?: number;
  /** Callback to open the full-screen trailer modal */
  onOpenTrailer?: () => void;
  /** Whether the video is currently playing */
  showPlayPause?: boolean;
}

const BackgroundTrailer = ({
  trailerKey,
  delay = 2000,
  onOpenTrailer,
  showPlayPause = true
}: BackgroundTrailerProps) => {
  const [showVideo, setShowVideo] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [iframeEl, setIframeEl] = useState<HTMLIFrameElement | null>(null);
  const [showControls, setShowControls] = useState(true);
  const [controlsTimeout, setControlsTimeout] = useState<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!trailerKey) return;
    const timer = setTimeout(() => setShowVideo(true), delay);
    return () => clearTimeout(timer);
  }, [trailerKey, delay]);

  useEffect(() => {
    if (showVideo) {
      const t = setTimeout(() => setLoaded(true), 800);
      return () => clearTimeout(t);
    }
  }, [showVideo]);

  // Auto-hide controls after 3s
  const resetControlsTimer = useCallback(() => {
    setShowControls(true);
    if (controlsTimeout) clearTimeout(controlsTimeout);
    const t = setTimeout(() => setShowControls(false), 3000);
    setControlsTimeout(t);
  }, [controlsTimeout]);

  useEffect(() => {
    // Start auto-hide timer when loaded
    if (loaded) {
      const t = setTimeout(() => setShowControls(false), 4000);
      setControlsTimeout(t);
      return () => clearTimeout(t);
    }
  }, [loaded]);

  const postCommand = useCallback(
    (func: string) => {
      if (!iframeEl?.contentWindow) return;
      iframeEl.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func }),
        '*'
      );
    },
    [iframeEl]
  );

  const toggleMute = useCallback(() => {
    const newMuted = !muted;
    setMuted(newMuted);
    postCommand(newMuted ? 'mute' : 'unMute');
    resetControlsTimer();
  }, [muted, postCommand, resetControlsTimer]);

  const togglePlay = useCallback(() => {
    const newPlaying = !playing;
    setPlaying(newPlaying);
    postCommand(newPlaying ? 'playVideo' : 'pauseVideo');
    resetControlsTimer();
  }, [playing, postCommand, resetControlsTimer]);

  if (!trailerKey || !showVideo) return null;

  const src = `https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&showinfo=0&rel=0&loop=1&playlist=${trailerKey}&modestbranding=1&iv_load_policy=3&disablekb=1&fs=0&playsinline=1&enablejsapi=1&origin=${window.location.origin}&vq=hd1080`;

  return (
    <div
      className="absolute inset-0 overflow-hidden transition-opacity duration-[1500ms]"
      style={{ opacity: loaded ? 1 : 0 }}
      onMouseMove={resetControlsTimer}
      onTouchStart={resetControlsTimer}>
      
      {/* 16:9 locked landscape iframe — covers any viewport using scale trick */}
      <div className="absolute inset-0 flex items-center justify-center">
        <iframe
          ref={setIframeEl}
          src={src}
          className="pointer-events-none border-0 w-[100vw] h-[56.25vw] min-h-[100vh] min-w-[177.78vh]"
          allow="autoplay; encrypted-media"
          allowFullScreen={false}
          title="Background trailer" />
        
      </div>

      {/* Overlay to mask YouTube branding/chrome */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-background/80 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-background/80 to-transparent" />
        <div className="absolute top-0 right-0 w-24 h-16 bg-gradient-to-bl from-background/60 to-transparent" />
        <div className="absolute top-0 left-0 w-48 h-12 bg-gradient-to-br from-background/60 to-transparent" />
      </div>

      {/* Immersive Controls — bottom right cluster */}
      






































      

      {/* "Now Playing" indicator — bottom left */}
      <div
        className={`absolute bottom-6 left-6 sm:bottom-8 sm:left-8 z-20 flex items-center gap-2 transition-all duration-500 ${
        showControls ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`
        }>
        
        









        
      </div>
    </div>);

};

export default BackgroundTrailer;