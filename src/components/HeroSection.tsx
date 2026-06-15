import { Play, Info, Volume2, VolumeX, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import WatchlistButton from '@/components/WatchlistButton';
import BackgroundTrailer from '@/components/BackgroundTrailer';
import { Movie, getBackdropUrl, getGenreNames, fetchMovieLogo, fetchTVShowLogo, getLogoUrl, getImageUrl, fetchMovieVideos, fetchTVShowVideos, getTrailerKey } from '@/lib/tmdb';
import { useState, useEffect, useCallback, memo, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWatchlist } from '@/hooks/useWatchlist';
import { toast } from 'sonner';

interface HeroSectionProps {
  movies: Movie[];
  isLoading: boolean;
}
interface MovieLogo {
  id: number;
  logoPath: string | null;
}

const HeroSection = memo(({
  movies,
  isLoading
}: HeroSectionProps) => {
  const navigate = useNavigate();
  const {
    isInWatchlist,
    toggleWatchlist
  } = useWatchlist();
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [logos, setLogos] = useState<MovieLogo[]>([]);
  const [logosLoading, setLogosLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [activeTrailerKey, setActiveTrailerKey] = useState<string | null>(null);
  const AUTO_SWIPE_INTERVAL = 8000;
  const heroMovies = movies.slice(0, 10);

  // Fetch logos for all hero movies
  useEffect(() => {
    if (heroMovies.length === 0) return;
    setLogosLoading(true);
    const fetchLogos = async () => {
      const logoPromises = heroMovies.map(async movie => {
        const isTV = movie.media_type === 'tv' || movie.first_air_date;
        const logoPath = isTV ? await fetchTVShowLogo(movie.id) : await fetchMovieLogo(movie.id);
        return {
          id: movie.id,
          logoPath
        };
      });
      const fetchedLogos = await Promise.all(logoPromises);
      setLogos(fetchedLogos);
      setLogosLoading(false);
    };
    fetchLogos();
  }, [heroMovies.length]);
  const goToSlide = useCallback((index: number) => {
    setActiveIndex(index);
    setProgress(0);
  }, []);
  const nextSlide = useCallback(() => {
    setActiveIndex(prev => (prev + 1) % heroMovies.length);
    setProgress(0);
  }, [heroMovies.length]);

  const prevSlide = useCallback(() => {
    setActiveIndex(prev => (prev - 1 + heroMovies.length) % heroMovies.length);
    setProgress(0);
  }, [heroMovies.length]);

  // Progress bar animation
  useEffect(() => {
    if (isLoading || heroMovies.length === 0) return;
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) return 0;
        return prev + 100 / (AUTO_SWIPE_INTERVAL / 50);
      });
    }, 50);
    return () => clearInterval(progressInterval);
  }, [isLoading, heroMovies.length, activeIndex]);

  // Auto-swipe
  useEffect(() => {
    if (isLoading || heroMovies.length === 0) return;
    const interval = setInterval(() => {
      nextSlide();
    }, AUTO_SWIPE_INTERVAL);
    return () => clearInterval(interval);
  }, [isLoading, heroMovies.length, nextSlide]);

  // Keyboard navigation
  useEffect(() => {
    if (isLoading || heroMovies.length === 0) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        prevSlide();
      } else if (e.key === 'ArrowRight') {
        nextSlide();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLoading, heroMovies.length, prevSlide, nextSlide]);

  // Fetch trailer for active hero movie
  useEffect(() => {
    if (heroMovies.length === 0) return;
    const movie = heroMovies[activeIndex];
    if (!movie) return;
    setActiveTrailerKey(null);
    const isTV = movie.media_type === 'tv' || movie.first_air_date;
    const fetchTrailer = isTV ? fetchTVShowVideos : fetchMovieVideos;
    fetchTrailer(movie.id).then(videos => {
      const key = getTrailerKey(videos);
      setActiveTrailerKey(key);
    }).catch(() => setActiveTrailerKey(null));
  }, [activeIndex, heroMovies]);

  if (isLoading || heroMovies.length === 0) {
    return <div className="relative h-[100svh] bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-primary/20 to-transparent" />
            </div>
          </div>
          <div className="text-center space-y-2">
            <span className="text-foreground/80 text-sm font-medium">Loading Experience</span>
            <div className="flex items-center gap-1 justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{
              animationDelay: '0ms'
            }} />
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{
              animationDelay: '150ms'
            }} />
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{
              animationDelay: '300ms'
            }} />
            </div>
          </div>
        </div>
      </div>;
  }
  const movie = heroMovies[activeIndex];
  const title = movie.title || movie.name || 'Unknown';
  const year = movie.release_date?.split('-')[0] || movie.first_air_date?.split('-')[0] || '2024';
  const genres = getGenreNames(movie.genre_ids);
  const rating = movie.vote_average.toFixed(1);
  const tomatoScore = Math.round(movie.vote_average * 10);
  const isTV = movie.media_type === 'tv' || movie.first_air_date;
  const currentLogo = logos.find(l => l.id === movie.id);
  const logoUrl = currentLogo?.logoPath ? getLogoUrl(currentLogo.logoPath) : null;
  const inWatchlist = isInWatchlist(movie.id, isTV ? 'tv' : 'movie');
  const handlePlayClick = () => {
    const route = isTV ? `/tv/${movie.id}` : `/movie/${movie.id}`;
    navigate(route);
  };
  const handleWatchlistClick = () => {
    const added = toggleWatchlist({
      id: movie.id,
      type: isTV ? 'tv' : 'movie',
      title: title,
      poster_path: movie.poster_path
    });
    if (added) {
      toast.success('Added to watchlist');
    } else {
      toast.info('Removed from watchlist');
    }
  };
  return (
    <div className="group relative h-[100svh] min-h-[600px] max-h-[1000px] overflow-hidden">
      {/* Background Images with Ken Burns Effect */}
      {heroMovies.map((m, index) => <div key={m.id} className={`absolute inset-0 transition-all duration-1500 ${index === activeIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-110'}`} style={{
      animation: index === activeIndex ? 'kenBurns 15s ease-in-out infinite alternate' : 'none'
    }}>
          <img src={getBackdropUrl(m.backdrop_path)} alt="" className="w-full h-full object-cover object-top sm:object-center" />
        </div>)}
      
      {/* Background Trailer Autoplay */}
      <BackgroundTrailer trailerKey={activeTrailerKey} delay={3000} onOpenTrailer={handlePlayClick} />

      {/* Premium overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/30 sm:via-background/60 sm:to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-background/10 sm:via-transparent sm:to-background/30" />
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-background/20" />
      
      {/* Animated grain overlay for premium feel */}
      <div className="absolute inset-0 opacity-[0.015] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIiB4PSIwIiB5PSIwIj48ZmVUdXJidWxlbmNlIGJhc2VGcmVxdWVuY3k9Ii43NSIgc3RpdGNoVGlsZXM9InN0aXRjaCIgdHlwZT0iZnJhY3RhbE5vaXNlIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPjwvZmlsdGVyPjxwYXRoIGQ9Ik0wIDBoMzAwdjMwMEgweiIgZmlsdGVyPSJ1cmwoI2EpIiBvcGFjaXR5PSIuMDUiLz48L3N2Zz4=')]" />

      {/* Content */}
      <div className="relative h-full container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 flex items-end pb-32 sm:pb-36 lg:pb-40">
        <div className="w-full max-w-xl sm:max-w-2xl lg:max-w-3xl space-y-3 sm:space-y-4 lg:space-y-5">
          {/* Platform & Quality Badges */}
          <div key={`badges-${activeIndex}`} className="flex items-center gap-2 animate-fade-in flex-wrap">
            <span className="relative px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-primary/20 border border-primary/30 text-primary text-[10px] sm:text-xs font-bold tracking-wider overflow-hidden">
              <span className="relative">✦ FEATURED</span>
            </span>
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 sm:py-1 bg-foreground/10 backdrop-blur-sm text-foreground/80 text-[10px] sm:text-xs font-medium rounded border border-foreground/10">4K</span>
              <span className="px-2 py-0.5 sm:py-1 bg-foreground/10 backdrop-blur-sm text-foreground/80 text-[10px] sm:text-xs font-medium rounded border border-foreground/10">HDR</span>
              <span className="hidden sm:block px-2 py-1 bg-foreground/10 backdrop-blur-sm text-foreground/80 text-xs font-medium rounded border border-foreground/10">ATMOS</span>
            </div>
          </div>

          {/* Title with Logo */}
          <div key={activeIndex} className="animate-fade-in min-h-[60px] sm:min-h-[80px] lg:min-h-[100px] flex items-center">
            {logosLoading ? <div className="space-y-2">
                <Skeleton className="h-10 sm:h-14 lg:h-16 w-[200px] sm:w-[280px] lg:w-[350px] bg-foreground/5" />
              </div> : logoUrl ? <img src={logoUrl} alt={title} className="max-h-[60px] sm:max-h-[90px] lg:max-h-[120px] max-w-[85%] w-auto object-contain drop-shadow-xl" /> : <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold text-foreground leading-none tracking-tight">
                {title}
              </h1>}
          </div>

          {/* Metadata Row */}
          <div key={`meta-${activeIndex}`} className="flex items-center gap-2 sm:gap-3 text-foreground/60 text-xs sm:text-sm flex-wrap animate-fade-in">
            <span className="text-foreground font-semibold">{year}</span>
            <span className="w-1 h-1 rounded-full bg-foreground/40" />
            <span className="font-medium">{genres.slice(0, 2).join(' • ')}</span>
            <span className="w-1 h-1 rounded-full bg-foreground/40" />
            
            {/* IMDb Rating */}
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-yellow-500/10 border border-yellow-500/20">
              <span className="text-yellow-400 font-bold text-[10px] sm:text-xs">IMDb</span>
              <span className="text-foreground font-semibold text-xs">{rating}</span>
            </div>
          </div>

          {/* Synopsis */}
          {movie.overview && <p className="text-foreground/50 text-sm max-w-lg line-clamp-2 animate-fade-in leading-relaxed">
              {movie.overview}
            </p>}

          {/* CTA Buttons */}
          <div className="flex items-center gap-2 sm:gap-3 pt-1 animate-fade-in">
            <Button onClick={handlePlayClick} className="bg-foreground text-background hover:bg-foreground/90 px-4 sm:px-6 lg:px-8 py-5 sm:py-6 text-sm font-semibold rounded-lg gap-2 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]">
              <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-background" />
              <span>Play</span>
            </Button>
            
            <Button onClick={() => navigate(isTV ? `/tv/${movie.id}` : `/movie/${movie.id}`)} variant="outline" className="px-4 sm:px-6 py-5 sm:py-6 text-sm font-semibold rounded-lg gap-2 bg-foreground/5 border-foreground/20 text-foreground hover:bg-foreground/10 backdrop-blur-sm transition-all duration-200">
              <Info className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">More Info</span>
              <span className="sm:hidden">Info</span>
            </Button>
            
            <WatchlistButton isInWatchlist={inWatchlist} onToggle={handleWatchlistClick} variant="hero" />
          </div>
        </div>

        {/* Slider Indicators - Centered */}
        <div className="absolute bottom-20 sm:bottom-24 lg:bottom-28 left-1/2 -translate-x-1/2 flex items-center gap-3 z-20">
          {/* Dot indicators with thumbnail previews */}
          <div className="flex items-center gap-2">
            {heroMovies.map((m, index) => (
              <div key={index} className="relative group/dot">
                {/* Thumbnail Preview - appears on hover */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 opacity-0 scale-90 pointer-events-none group-hover/dot:opacity-100 group-hover/dot:scale-100 transition-all duration-300 origin-bottom z-30">
                  <div className="relative rounded-lg overflow-hidden shadow-2xl border border-foreground/20 bg-background/80 backdrop-blur-sm">
                    <img 
                      src={getImageUrl(m.poster_path, 'w500')} 
                      alt={m.title || m.name || ''}
                      className="w-16 h-24 sm:w-20 sm:h-28 object-cover"
                    />
                    {/* Title overlay */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/80 to-transparent p-1.5 pt-4">
                      <p className="text-[9px] sm:text-[10px] font-medium text-foreground line-clamp-2 text-center leading-tight">
                        {m.title || m.name}
                      </p>
                    </div>
                    {/* Active indicator */}
                    {index === activeIndex && (
                      <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary" />
                    )}
                  </div>
                  {/* Arrow pointer */}
                  <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 bg-background/80 border-r border-b border-foreground/20" />
                </div>
                
                {/* Dot button */}
                <button 
                  onClick={() => goToSlide(index)} 
                  className={`relative h-1.5 rounded-full transition-all duration-300 ${index === activeIndex ? 'w-8 bg-primary animate-pulse' : 'w-2 bg-foreground/30 hover:bg-foreground/50'}`}
                >
                  {index === activeIndex && (
                    <>
                      <span className="absolute inset-0 bg-primary/30 rounded-full animate-ping" style={{ animationDuration: '2s' }} />
                      <span 
                        className="absolute inset-0 bg-primary/50 rounded-full" 
                        style={{
                          width: `${progress}%`,
                          transition: 'width 50ms linear'
                        }} 
                      />
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
          
          {/* Mute button - desktop only */}
          <button onClick={() => setIsMuted(!isMuted)} className="hidden lg:flex w-8 h-8 rounded-full bg-foreground/10 border border-foreground/15 items-center justify-center text-foreground/50 hover:text-foreground hover:bg-foreground/15 transition-all duration-200">
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
      
      {/* Arrow Navigation Buttons */}
      <button 
        onClick={prevSlide}
        className="absolute left-4 sm:left-6 lg:left-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-background/20 backdrop-blur-sm border border-foreground/10 flex items-center justify-center text-foreground/60 hover:text-foreground hover:bg-background/40 transition-all duration-300 opacity-0 group-hover:opacity-100 hover:scale-110"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>
      <button 
        onClick={nextSlide}
        className="absolute right-4 sm:right-6 lg:right-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-background/20 backdrop-blur-sm border border-foreground/10 flex items-center justify-center text-foreground/60 hover:text-foreground hover:bg-background/40 transition-all duration-300 opacity-0 group-hover:opacity-100 hover:scale-110"
        aria-label="Next slide"
      >
        <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>

      {/* Bottom fade for smooth transition to content */}
      <div className="absolute bottom-0 left-0 right-0 h-32 sm:h-40 bg-gradient-to-t from-background to-transparent pointer-events-none" />

      {/* CSS for Ken Burns animation */}
      <style>{`
        @keyframes kenBurns {
          0% { transform: scale(1); }
          100% { transform: scale(1.05); }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </div>
  );
});

HeroSection.displayName = 'HeroSection';

export default HeroSection;