import { useNavigate } from 'react-router-dom';
import { Play, X } from 'lucide-react';
import { useWatchProgress } from '@/hooks/useWatchProgress';
import { getImageUrl } from '@/lib/tmdb';

const ContinueWatchingRow = () => {
  const navigate = useNavigate();
  const { getContinueWatching, removeFromProgress } = useWatchProgress();
  const continueWatching = getContinueWatching();

  if (continueWatching.length === 0) return null;

  const handleClick = (item: typeof continueWatching[number]) => {
    navigate(item.type === 'tv' ? `/tv/${item.id}` : `/movie/${item.id}`);
  };

  const handleRemove = (e: React.MouseEvent, item: typeof continueWatching[number]) => {
    e.stopPropagation();
    removeFromProgress(item.id, item.type);
  };

  const formatTimeLeft = (progress: number, duration?: number) => {
    if (!duration) return `${100 - Math.round(progress)}% left`;
    const minutesLeft = Math.round((duration * (100 - progress)) / 100);
    if (minutesLeft >= 60) {
      const hours = Math.floor(minutesLeft / 60);
      const mins = minutesLeft % 60;
      return `${hours}h ${mins}m left`;
    }
    return `${minutesLeft}m left`;
  };

  return (
    <section className="py-5 sm:py-6 lg:py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="mb-4 sm:mb-5 lg:mb-6">
          <h2 className="text-lg sm:text-xl lg:text-2xl xl:text-3xl font-display tracking-wider text-foreground uppercase flex items-center gap-2.5 sm:gap-3 lg:gap-4">
            Continue Watching
            <span className="w-8 sm:w-10 lg:w-14 h-0.5 sm:h-[3px] bg-gradient-to-r from-amber-400 to-transparent rounded-full" />
          </h2>
          <p className="text-muted-foreground text-xs sm:text-sm lg:text-base mt-1 sm:mt-1.5 font-body">Pick up where you left off</p>
        </div>

        <div className="flex gap-3 sm:gap-4 lg:gap-5 xl:gap-6 overflow-x-auto pb-4 scrollbar-hide">
          {continueWatching.map((item) => (
            <div 
              key={`${item.type}-${item.id}`}
              className="flex-shrink-0 w-[260px] sm:w-[280px] md:w-[320px] lg:w-[360px] xl:w-[400px] group cursor-pointer relative"
              onClick={() => handleClick(item)}
            >
              <div className="aspect-video rounded-lg sm:rounded-xl lg:rounded-2xl overflow-hidden relative bg-muted">
                <img
                  src={getImageUrl(item.backdrop_path || item.poster_path, 'w780')}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="w-14 h-14 lg:w-16 lg:h-16 xl:w-18 xl:h-18 rounded-full bg-background/90 flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-transform duration-300">
                    <Play className="w-6 h-6 lg:w-7 lg:h-7 text-foreground ml-1" fill="currentColor" />
                  </div>
                </div>
                <button
                  onClick={(e) => handleRemove(e, item)}
                  className="absolute top-2 lg:top-3 right-2 lg:right-3 w-7 h-7 lg:w-8 lg:h-8 rounded-full bg-black/60 flex items-center justify-center text-white/60 hover:text-white hover:bg-black/80 opacity-0 group-hover:opacity-100 transition-all duration-300"
                >
                  <X className="w-4 h-4 lg:w-5 lg:h-5" />
                </button>
                <div className="absolute bottom-0 left-0 right-0 h-1 lg:h-1.5 bg-white/20">
                  <div className="h-full bg-primary transition-all duration-300" style={{ width: `${item.progress}%` }} />
                </div>
              </div>
              <div className="mt-3 lg:mt-4 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-primary font-title text-sm lg:text-base font-bold italic line-clamp-1 uppercase tracking-wide">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 lg:mt-1 text-muted-foreground text-xs lg:text-sm font-body">
                    {formatTimeLeft(item.progress, item.duration)}
                  </p>
                </div>
                <span className="text-xs lg:text-sm text-muted-foreground bg-muted px-2 lg:px-2.5 py-0.5 lg:py-1 rounded lg:rounded-md shrink-0">
                  {item.type === 'tv' ? 'TV' : 'Movie'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ContinueWatchingRow;
