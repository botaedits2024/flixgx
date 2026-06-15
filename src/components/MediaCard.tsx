import { memo, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Star } from 'lucide-react';
import { getImageUrl } from '@/lib/tmdb';
import { cn } from '@/lib/utils';
import HoverVideoPreview from '@/components/HoverVideoPreview';

interface MediaCardProps {
  id: number;
  title: string;
  posterPath: string | null;
  rating?: number;
  releaseDate?: string;
  mediaType: 'movie' | 'tv';
  className?: string;
  index?: number;
  showAnimation?: boolean;
}

const MediaCard = memo(({
  id,
  title,
  posterPath,
  rating,
  releaseDate,
  mediaType,
  className,
  index = 0,
  showAnimation = true,
}: MediaCardProps) => {
  const navigate = useNavigate();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = useCallback(() => {
    navigate(`/${mediaType}/${id}`);
  }, [navigate, mediaType, id]);

  const handleImageLoad = useCallback(() => {
    setImageLoaded(true);
  }, []);

  return (
    <div
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        'group cursor-pointer',
        showAnimation && 'opacity-0 animate-fade-in',
        className
      )}
      style={showAnimation ? { animationDelay: `${0.03 * (index % 18)}s`, animationFillMode: 'forwards' } : undefined}
    >
      <div className="relative aspect-[2/3] rounded-lg sm:rounded-xl overflow-hidden bg-white/5">
        {/* Skeleton while loading */}
        {!imageLoaded && (
          <div className="absolute inset-0 bg-muted animate-pulse" />
        )}
        <img
          src={getImageUrl(posterPath, 'w500')}
          alt={title}
          className={cn(
            "w-full h-full object-cover transition-transform duration-500 group-hover:scale-110",
            !imageLoaded && "opacity-0"
          )}
          loading="lazy"
          decoding="async"
          onLoad={handleImageLoad}
        />
        
        {/* Hover Video Preview */}
        <HoverVideoPreview
          contentId={id}
          mediaType={mediaType}
          isHovered={isHovered}
          delay={600}
        />
        
        {/* Hover Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Play Button Overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 flex items-center justify-center shadow-xl shadow-amber-500/30 transform scale-75 group-hover:scale-100 transition-transform duration-300">
            <Play className="w-5 h-5 sm:w-6 sm:h-6 text-black fill-black ml-0.5" />
          </div>
        </div>

        {/* Rating Badge */}
        {rating !== undefined && (
          <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-lg bg-black/70 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300">
            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
            <span className="text-white text-xs font-semibold">
              {rating.toFixed(1)}
            </span>
          </div>
        )}

        {/* Border Glow Effect */}
        <div className="absolute inset-0 rounded-lg sm:rounded-xl ring-2 ring-transparent group-hover:ring-amber-400/50 transition-all duration-300" />
      </div>

      {/* Title & Year */}
      <div className="mt-2 sm:mt-3">
        <p className="text-sm font-medium text-foreground/90 truncate group-hover:text-amber-400 transition-colors duration-300">
          {title}
        </p>
        {releaseDate && (
          <p className="text-xs text-muted-foreground mt-0.5">
            {releaseDate.split('-')[0]}
          </p>
        )}
      </div>
    </div>
  );
});

MediaCard.displayName = 'MediaCard';

export default MediaCard;
