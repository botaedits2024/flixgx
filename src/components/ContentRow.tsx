import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Play, Star } from 'lucide-react';
import { useRef, useEffect, useCallback, useState, memo } from 'react';
import { Movie, getImageUrl, getGenreNames } from '@/lib/tmdb';
import HoverVideoPreview from '@/components/HoverVideoPreview';

interface ContentRowProps {
  title: string;
  subtitle?: string;
  movies: Movie[];
  isLoading: boolean;
}

const ContentRow = memo(({ title, subtitle, movies, isLoading }: ContentRowProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const itemsToShow = Math.min(movies.length, 10);
  const totalDots = Math.ceil(itemsToShow / 3);
  const AUTO_SWIPE_INTERVAL = 8000;

  const updateScrollButtons = useCallback(() => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  }, []);

  const scroll = useCallback((direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const container = scrollRef.current;
      const scrollAmount = container.clientWidth * 0.8;
      
      if (direction === 'right') {
        container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      } else {
        container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
      }
    }
  }, []);

  const handleScroll = useCallback(() => {
    if (scrollRef.current) {
      const container = scrollRef.current;
      const scrollPosition = container.scrollLeft;
      const maxScroll = container.scrollWidth - container.clientWidth;
      const newIndex = Math.round((scrollPosition / maxScroll) * (totalDots - 1));
      setActiveIndex(Math.max(0, Math.min(newIndex, totalDots - 1)));
      updateScrollButtons();
    }
  }, [totalDots, updateScrollButtons]);

  useEffect(() => {
    const container = scrollRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true });
      updateScrollButtons();
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [handleScroll, updateScrollButtons]);

  // Progress bar animation
  useEffect(() => {
    if (isLoading || movies.length === 0) return;
    
    setProgress(0);
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) return 0;
        return prev + (100 / (AUTO_SWIPE_INTERVAL / 50));
      });
    }, 50);

    return () => clearInterval(progressInterval);
  }, [isLoading, movies.length, activeIndex]);

  // Auto-swipe
  useEffect(() => {
    if (isLoading || movies.length === 0) return;
    
    const interval = setInterval(() => {
      if (scrollRef.current) {
        const container = scrollRef.current;
        const maxScroll = container.scrollWidth - container.clientWidth;
        
        if (container.scrollLeft >= maxScroll - 10) {
          container.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          scroll('right');
        }
      }
    }, AUTO_SWIPE_INTERVAL);

    return () => clearInterval(interval);
  }, [isLoading, movies.length, scroll]);

  const handleClick = useCallback((movie: Movie) => {
    const isTV = movie.media_type === 'tv' || movie.first_air_date;
    if (isTV) {
      navigate(`/tv/${movie.id}`);
    } else {
      navigate(`/movie/${movie.id}`);
    }
  }, [navigate]);

  if (isLoading) {
    return (
      <section className="py-4 sm:py-6 lg:py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          {/* Header Skeleton */}
          <div className="mb-4 sm:mb-5 lg:mb-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="h-6 sm:h-7 lg:h-8 bg-foreground/5 rounded-lg w-36 sm:w-44 lg:w-52 relative overflow-hidden">
                <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-foreground/[0.03] to-transparent" />
              </div>
              <div className="w-8 sm:w-12 lg:w-16 h-0.5 bg-foreground/5 rounded-full" />
            </div>
            {subtitle && (
              <div className="h-3.5 bg-foreground/5 rounded w-28 sm:w-32 lg:w-36 mt-2 relative overflow-hidden">
                <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-foreground/[0.03] to-transparent" />
              </div>
            )}
          </div>
          
          {/* Cards Skeleton */}
          <div className="flex gap-3 sm:gap-4 lg:gap-5 overflow-x-auto pb-4 scrollbar-hide">
            {[...Array(6)].map((_, i) => (
              <div 
                key={i} 
                className="flex-shrink-0 w-[140px] sm:w-[160px] md:w-[180px] lg:w-[200px] xl:w-[220px]"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                {/* Poster Skeleton */}
                <div className="relative aspect-[2/3] bg-foreground/5 rounded-xl sm:rounded-2xl overflow-hidden">
                  <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-foreground/[0.03] to-transparent" style={{ animationDelay: `${i * 0.15}s` }} />
                  <div className="absolute inset-0 bg-gradient-to-br from-foreground/[0.02] to-transparent" />
                </div>
                
                {/* Title Skeleton */}
                <div className="mt-2.5 sm:mt-3 h-4 sm:h-4.5 bg-foreground/5 rounded-lg relative overflow-hidden w-3/4">
                  <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-foreground/[0.03] to-transparent" />
                </div>
                
                {/* Meta Skeleton */}
                <div className="mt-1.5 sm:mt-2 flex items-center gap-2">
                  <div className="h-3 sm:h-3.5 bg-foreground/5 rounded relative overflow-hidden w-10">
                    <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-foreground/[0.03] to-transparent" />
                  </div>
                  <div className="w-1 h-1 rounded-full bg-foreground/10" />
                  <div className="h-3 sm:h-3.5 bg-foreground/5 rounded relative overflow-hidden w-8">
                    <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-foreground/[0.03] to-transparent" />
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Dot Indicators Skeleton */}
          <div className="flex justify-center gap-1.5 sm:gap-2 mt-3 sm:mt-4">
            <div className="h-1.5 w-8 sm:w-10 rounded-full bg-foreground/5" />
            <div className="h-1.5 w-2 rounded-full bg-foreground/5" />
            <div className="h-1.5 w-2 rounded-full bg-foreground/5" />
          </div>
        </div>
        
        {/* Shimmer keyframe */}
        <style>{`
          @keyframes shimmer {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
        `}</style>
      </section>
    );
  }

  return (
    <section className="py-4 sm:py-6 lg:py-8 relative group/section">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
        {/* Header */}
        <div className="flex items-end justify-between mb-4 sm:mb-5 lg:mb-6">
          <div>
            <h2 className="text-lg sm:text-xl lg:text-2xl xl:text-3xl font-display tracking-wider text-foreground uppercase flex items-center gap-3 sm:gap-4">
              {title}
              <span className="w-8 sm:w-12 lg:w-16 h-0.5 bg-gradient-to-r from-primary to-transparent rounded-full" />
            </h2>
            {subtitle && (
              <p className="text-muted-foreground text-[11px] sm:text-xs lg:text-sm mt-1 sm:mt-1.5 font-medium">{subtitle}</p>
            )}
          </div>
          {/* Navigation Arrows */}
          <div className="hidden sm:flex items-center gap-2 lg:gap-3">
            <button 
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              className={`p-2 lg:p-2.5 rounded-xl transition-all duration-300 ${
                canScrollLeft 
                  ? 'bg-foreground/10 text-foreground hover:bg-foreground/20 hover:scale-110 border border-foreground/10 shadow-lg' 
                  : 'bg-foreground/5 text-foreground/20 border border-foreground/5 cursor-not-allowed'
              }`}
            >
              <ChevronLeft className="w-4 h-4 lg:w-5 lg:h-5" />
            </button>
            <button 
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              className={`p-2 lg:p-2.5 rounded-xl transition-all duration-300 ${
                canScrollRight 
                  ? 'bg-foreground/10 text-foreground hover:bg-foreground/20 hover:scale-110 border border-foreground/10 shadow-lg' 
                  : 'bg-foreground/5 text-foreground/20 border border-foreground/5 cursor-not-allowed'
              }`}
            >
              <ChevronRight className="w-4 h-4 lg:w-5 lg:h-5" />
            </button>
          </div>
        </div>

        {/* Cards */}
        <div 
          ref={scrollRef}
          className="flex gap-3 sm:gap-4 lg:gap-5 overflow-x-auto pb-4 scrollbar-hide scroll-smooth snap-x snap-mandatory"
        >
          {movies.slice(0, 12).map((movie, index) => (
            <div 
              key={movie.id} 
              className="flex-shrink-0 w-[140px] sm:w-[160px] md:w-[180px] lg:w-[200px] xl:w-[220px] group cursor-pointer snap-start"
              onClick={() => handleClick(movie)}
              onMouseEnter={() => setHoveredId(movie.id)}
              onMouseLeave={() => setHoveredId(null)}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="relative aspect-[2/3] rounded-xl sm:rounded-2xl overflow-hidden bg-card shadow-lg">
                {/* Poster Image */}
                <img
                  src={getImageUrl(movie.poster_path)}
                  alt={movie.title || movie.name}
                  className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
                  loading="lazy"
                  decoding="async"
                />
                
                {/* Hover Video Preview */}
                <HoverVideoPreview
                  contentId={movie.id}
                  mediaType={movie.media_type === 'tv' || movie.first_air_date ? 'tv' : 'movie'}
                  isHovered={hoveredId === movie.id}
                  delay={600}
                />
                
                {/* Hover Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent opacity-0 sm:group-hover:opacity-100 transition-all duration-500 z-[11]" />
                
                {/* Play Button Overlay */}
                <div className="hidden sm:flex absolute inset-0 items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 z-[12]">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-2xl shadow-primary/40 transform scale-50 group-hover:scale-100 transition-transform duration-500 border-2 border-white/20">
                    <Play className="w-6 h-6 sm:w-7 sm:h-7 text-primary-foreground fill-primary-foreground ml-1" />
                  </div>
                </div>
                
                {/* Hover Info Panel */}
                <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 opacity-0 sm:group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0 z-[13]">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary/20 backdrop-blur-sm">
                      <Star className="w-3 h-3 text-primary fill-primary" />
                      <span className="text-foreground text-[11px] font-bold">{movie.vote_average.toFixed(1)}</span>
                    </div>
                    <span className="text-foreground/60 text-[10px]">{(movie.release_date || movie.first_air_date)?.split('-')[0]}</span>
                  </div>
                  <p className="text-foreground/70 text-[10px] line-clamp-2">
                    {getGenreNames(movie.genre_ids).slice(0, 2).join(' • ')}
                  </p>
                </div>
                
                {/* Top badges */}
                <div className="absolute top-2 right-2 flex flex-col gap-1.5 opacity-0 sm:group-hover:opacity-100 transition-all duration-300 z-[13]">
                  {movie.vote_average >= 8 && (
                    <div className="px-2 py-1 rounded-md bg-primary/90 backdrop-blur-sm">
                      <span className="text-primary-foreground text-[9px] font-bold tracking-wide">TOP RATED</span>
                    </div>
                  )}
                </div>
                
                {/* Border Glow Effect */}
                <div className="absolute inset-0 rounded-xl sm:rounded-2xl ring-2 ring-transparent sm:group-hover:ring-primary/50 transition-all duration-500 z-[14]" />
                
                {/* Premium shine effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out z-[14]" />
              </div>
              
              {/* Title */}
              <h3 className="mt-2.5 sm:mt-3 text-foreground font-semibold text-xs sm:text-sm lg:text-base line-clamp-1 group-hover:text-primary transition-colors duration-300">
                {movie.title || movie.name}
              </h3>
              
              {/* Meta info */}
              <div className="mt-1 flex items-center gap-2 text-muted-foreground text-[10px] sm:text-xs">
                <span>{(movie.release_date || movie.first_air_date)?.split('-')[0]}</span>
                <span className="w-1 h-1 rounded-full bg-muted-foreground/50" />
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-primary fill-primary" />
                  <span>{movie.vote_average.toFixed(1)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Dot Indicators with Progress */}
        {totalDots > 1 && (
          <div className="flex justify-center gap-1.5 sm:gap-2 mt-3 sm:mt-4">
            {[...Array(totalDots)].map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  if (scrollRef.current) {
                    const maxScroll = scrollRef.current.scrollWidth - scrollRef.current.clientWidth;
                    const targetScroll = (index / (totalDots - 1)) * maxScroll;
                    scrollRef.current.scrollTo({ left: targetScroll, behavior: 'smooth' });
                  }
                }}
                className={`h-1.5 rounded-full transition-all duration-500 overflow-hidden relative ${
                  index === activeIndex 
                    ? 'w-8 sm:w-10 bg-foreground/20' 
                    : 'w-2 bg-foreground/20 hover:bg-foreground/40'
                }`}
                aria-label={`Go to section ${index + 1}`}
              >
                {index === activeIndex && (
                  <div 
                    className="absolute inset-0 bg-gradient-to-r from-primary to-primary/80 rounded-full origin-left transition-transform duration-75"
                    style={{ transform: `scaleX(${progress / 100})` }}
                  />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
});

ContentRow.displayName = 'ContentRow';

export default ContentRow;