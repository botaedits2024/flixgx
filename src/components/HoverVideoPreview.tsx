import { useState, useRef, useEffect, useCallback, forwardRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { getCompanyVideoUrl } from '@/lib/videoConfig';
import { getContentById } from '@/lib/contentConfig';

interface HoverVideoPreviewProps {
  contentId: number;
  mediaType: 'movie' | 'tv';
  isHovered: boolean;
  /** Delay in ms before starting video (default 600ms) */
  delay?: number;
}

/**
 * Inline video preview that plays the company intro on hover.
 * Checks contentConfig first for production company, then fetches from TMDB.
 */
const HoverVideoPreview = forwardRef<HTMLDivElement, HoverVideoPreviewProps>(({ contentId, mediaType, isHovered, delay = 600 }, _ref) => {
  const [showVideo, setShowVideo] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fetchedRef = useRef(false);

  // Resolve video URL from config or TMDB
  const resolveVideoUrl = useCallback(async () => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    // 1. Check contentConfig for known production company
    const configItem = getContentById(contentId);
    if (configItem && 'production' in configItem) {
      const fakeCompany = [{ id: 0, name: configItem.production }];
      setVideoUrl(getCompanyVideoUrl(fakeCompany));
      return;
    }

    // 2. Fetch from TMDB
    try {
      const endpoint = mediaType === 'movie'
        ? `https://api.themoviedb.org/3/movie/${contentId}?api_key=893e1103dea135f74d571b3ae1794603`
        : `https://api.themoviedb.org/3/tv/${contentId}?api_key=893e1103dea135f74d571b3ae1794603`;
      const res = await fetch(endpoint);
      if (res.ok) {
        const data = await res.json();
        setVideoUrl(getCompanyVideoUrl(data.production_companies));
      } else {
        setVideoUrl(getCompanyVideoUrl());
      }
    } catch {
      setVideoUrl(getCompanyVideoUrl());
    }
  }, [contentId, mediaType]);

  useEffect(() => {
    if (isHovered) {
      timerRef.current = setTimeout(() => {
        resolveVideoUrl();
        setShowVideo(true);
      }, delay);
    } else {
      if (timerRef.current) clearTimeout(timerRef.current);
      setShowVideo(false);
      setLoaded(false);
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isHovered, delay, resolveVideoUrl]);

  // Play/pause based on showVideo
  useEffect(() => {
    if (showVideo && videoUrl && videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, [showVideo, videoUrl]);

  if (!showVideo || !videoUrl) return null;

  return (
    <div
      className={`absolute inset-0 z-10 transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
    >
      <video
        ref={videoRef}
        src={videoUrl}
        muted={isMuted}
        loop
        playsInline
        className="w-full h-full object-cover"
        onLoadedData={() => setLoaded(true)}
        onError={() => setShowVideo(false)}
      />
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

      {/* Mute toggle */}
      {loaded && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsMuted((m) => !m);
          }}
          className="absolute bottom-2 right-2 z-20 p-1.5 rounded-full bg-black/50 backdrop-blur-sm border border-white/10 text-white/70 hover:text-white transition-all"
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
        </button>
      )}
    </div>
  );
});

HoverVideoPreview.displayName = 'HoverVideoPreview';

export default HoverVideoPreview;
