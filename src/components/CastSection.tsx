import { getImageUrl } from '@/lib/tmdb';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState, useCallback } from 'react';

interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

interface CastSectionProps {
  cast: CastMember[];
  title?: string;
}

const CastSection = ({ cast, title = "Cast" }: CastSectionProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollButtons = useCallback(() => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  }, []);

  const scroll = useCallback((direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.clientWidth * 0.6;
      scrollRef.current.scrollBy({ 
        left: direction === 'right' ? scrollAmount : -scrollAmount, 
        behavior: 'smooth' 
      });
    }
  }, []);

  if (!cast || cast.length === 0) return null;

  return (
    <div className="mt-10 sm:mt-14 lg:mt-20">
      {/* Header */}
      <div className="flex items-end justify-between mb-4 sm:mb-6 lg:mb-8">
        <div>
          <h2 className="text-lg sm:text-xl lg:text-2xl xl:text-3xl font-display tracking-wider text-white uppercase flex items-center gap-2.5 sm:gap-3 lg:gap-4">
            {title}
            <span className="w-8 sm:w-10 lg:w-14 h-0.5 sm:h-[3px] bg-gradient-to-r from-amber-400 to-transparent rounded-full" />
          </h2>
          <p className="text-white/40 text-xs sm:text-sm lg:text-base mt-1 sm:mt-1.5 font-body">Meet the stars</p>
        </div>
        
        {/* Navigation Arrows */}
        <div className="hidden sm:flex items-center gap-2 lg:gap-3">
          <button 
            onClick={() => scroll('left')}
            disabled={!canScrollLeft}
            className={`p-2 lg:p-2.5 rounded-full transition-all duration-300 ${
              canScrollLeft 
                ? 'bg-white/10 text-white hover:bg-white/20 hover:scale-110 border border-white/10' 
                : 'bg-white/5 text-white/20 border border-white/5 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="w-4 h-4 lg:w-5 lg:h-5" />
          </button>
          <button 
            onClick={() => scroll('right')}
            disabled={!canScrollRight}
            className={`p-2 lg:p-2.5 rounded-full transition-all duration-300 ${
              canScrollRight 
                ? 'bg-white/10 text-white hover:bg-white/20 hover:scale-110 border border-white/10' 
                : 'bg-white/5 text-white/20 border border-white/5 cursor-not-allowed'
            }`}
          >
            <ChevronRight className="w-4 h-4 lg:w-5 lg:h-5" />
          </button>
        </div>
      </div>

      {/* Cast List */}
      <div 
        ref={scrollRef}
        onScroll={updateScrollButtons}
        className="flex gap-4 sm:gap-5 lg:gap-6 xl:gap-8 overflow-x-auto pb-4 scrollbar-hide scroll-smooth"
      >
        {cast.slice(0, 12).map((member) => (
          <div 
            key={member.id}
            className="flex-shrink-0 w-[100px] sm:w-[120px] md:w-[140px] lg:w-[160px] xl:w-[180px] group"
          >
            {/* Avatar */}
            <div className="aspect-square rounded-full overflow-hidden bg-white/5 ring-2 ring-white/10 group-hover:ring-amber-400/40 transition-all duration-300 relative">
              {member.profile_path ? (
                <img
                  src={getImageUrl(member.profile_path)}
                  alt={member.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-white/5">
                  <span className="text-white/30 text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-display">
                    {member.name.charAt(0)}
                  </span>
                </div>
              )}
              
              {/* Hover overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
            
            {/* Info */}
            <div className="mt-3 sm:mt-4 lg:mt-5 text-center">
              <h3 className="text-white font-semibold text-xs sm:text-sm lg:text-base line-clamp-1 group-hover:text-amber-400 transition-colors duration-300">
                {member.name}
              </h3>
              <p className="mt-0.5 sm:mt-1 text-white/40 text-[10px] sm:text-xs lg:text-sm font-body line-clamp-1">
                {member.character}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CastSection;