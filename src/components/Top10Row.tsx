import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getImageUrl } from '@/lib/tmdb';
import { useRef, useState, useEffect } from 'react';

interface Movie {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
  media_type?: string;
}

interface Top10RowProps {
  title: string;
  movies: Movie[];
  isLoading?: boolean;
}

const Top10Row = ({ title, movies, isLoading }: Top10RowProps) => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollButtons = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  useEffect(() => {
    updateScrollButtons();
  }, [movies]);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const scrollAmount = scrollRef.current.clientWidth * 0.6;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  if (isLoading) {
    return (
      <section className="py-6 sm:py-8 lg:py-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end gap-4 mb-6">
            <div className="h-20 w-48 bg-secondary/20 rounded animate-pulse" />
            <div className="h-6 w-36 bg-secondary/20 rounded animate-pulse mb-2" />
          </div>
          <div className="flex gap-1 overflow-hidden pb-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex-shrink-0 flex items-end">
                <div className="w-12 h-32 bg-secondary/10 rounded" />
                <div className="w-[150px] lg:w-[200px] aspect-[2/3] bg-secondary/20 rounded-lg animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!movies || movies.length === 0) return null;

  const top10 = movies.slice(0, 10);

  const handleClick = (movie: Movie) => {
    const type = movie.media_type === 'tv' ? 'tv' : 'movie';
    navigate(`/${type}/${movie.id}`);
  };

  return (
    <section className="py-4 sm:py-6 lg:py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-end gap-3 sm:gap-4 mb-4 sm:mb-6">
          <h2
            className="text-7xl sm:text-8xl lg:text-[10rem] font-display font-black leading-none tracking-tighter select-none"
            style={{
              WebkitTextStroke: '2px hsl(var(--primary))',
              WebkitTextFillColor: 'transparent',
            }}
          >
            TOP 10
          </h2>
          <p className="text-foreground/60 text-xs sm:text-sm lg:text-base font-medium tracking-widest uppercase pb-1 sm:pb-2 lg:pb-3">
            Content<br />Today
          </p>
        </div>

        {/* Carousel */}
        <div className="group/row relative -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8">
          {/* Left Arrow */}
          <button
            onClick={() => scroll('left')}
            className={`absolute left-0 top-0 bottom-4 z-20 w-10 sm:w-14 flex items-center justify-center bg-gradient-to-r from-background via-background/80 to-transparent transition-opacity duration-300 ${canScrollLeft ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-7 h-7 sm:w-8 sm:h-8 text-foreground/80 hover:text-foreground transition-colors" />
          </button>

          {/* Right Arrow */}
          <button
            onClick={() => scroll('right')}
            className={`absolute right-0 top-0 bottom-4 z-20 w-10 sm:w-14 flex items-center justify-center bg-gradient-to-l from-background via-background/80 to-transparent transition-opacity duration-300 ${canScrollRight ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            aria-label="Scroll right"
          >
            <ChevronRight className="w-7 h-7 sm:w-8 sm:h-8 text-foreground/80 hover:text-foreground transition-colors" />
          </button>

          <div
            ref={scrollRef}
            onScroll={updateScrollButtons}
            className="flex gap-0 overflow-x-auto scrollbar-hide pb-4"
          >
            {top10.map((movie, index) => (
              <div
                key={movie.id}
                onClick={() => handleClick(movie)}
                className="flex-shrink-0 relative cursor-pointer group/card"
                style={{ paddingRight: index < 9 ? '4px' : '0' }}
              >
                <div className="relative flex items-end">
                  {/* Large Number */}
                  <div className="relative z-0 flex-shrink-0 -mr-4 sm:-mr-6 lg:-mr-8">
                    <span
                      className="text-[140px] sm:text-[180px] lg:text-[240px] font-display font-black leading-[0.8] select-none block"
                      style={{
                        WebkitTextStroke: index < 3 ? '3px hsl(var(--primary))' : '2px hsl(var(--primary) / 0.5)',
                        WebkitTextFillColor: 'transparent',
                        filter: index < 3 ? 'drop-shadow(0 0 25px hsl(var(--primary) / 0.3))' : 'none',
                      }}
                    >
                      {index + 1}
                    </span>
                  </div>

                  {/* Poster */}
                  <div className="relative z-10 w-[160px] sm:w-[200px] lg:w-[260px] aspect-[2/3] rounded-lg sm:rounded-xl overflow-hidden bg-secondary/30 transition-all duration-500 group-hover/card:scale-105 group-hover/card:z-30 group-hover/card:shadow-2xl group-hover/card:shadow-primary/20">
                    <img
                      src={getImageUrl(movie.poster_path, 'w780')}
                      alt={movie.title || movie.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-110"
                      loading="lazy"
                    />
                    {/* Gradient overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-400" />
                    {/* Title on hover */}
                    <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 translate-y-4 opacity-0 group-hover/card:translate-y-0 group-hover/card:opacity-100 transition-all duration-400">
                      <p className="text-white text-xs sm:text-sm font-semibold line-clamp-2 drop-shadow-lg">
                        {movie.title || movie.name}
                      </p>
                    </div>
                    {/* Border glow on hover */}
                    <div className="absolute inset-0 rounded-lg sm:rounded-xl ring-1 ring-foreground/5 group-hover/card:ring-2 group-hover/card:ring-primary/50 transition-all duration-300" />
                    {/* Top 3 crown badge */}
                    {index < 3 && (
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-primary/90 text-primary-foreground text-[10px] sm:text-xs font-bold shadow-lg">
                        #{index + 1}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Top10Row;
