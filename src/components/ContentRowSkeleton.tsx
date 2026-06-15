import { memo } from 'react';
import { cn } from '@/lib/utils';

interface ContentRowSkeletonProps {
  showSubtitle?: boolean;
  cardCount?: number;
  className?: string;
}

const ContentRowSkeleton = memo(({ 
  showSubtitle = true, 
  cardCount = 6,
  className 
}: ContentRowSkeletonProps) => {
  return (
    <section className={cn("py-4 sm:py-6 lg:py-8", className)}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
        {/* Header Skeleton */}
        <div className="mb-4 sm:mb-5 lg:mb-6">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="h-6 sm:h-7 lg:h-8 skeleton-block rounded-lg w-36 sm:w-44 lg:w-52" />
            <div className="w-8 sm:w-12 lg:w-16 h-0.5 skeleton-block rounded-full" />
          </div>
          {showSubtitle && (
            <div className="h-3.5 skeleton-block rounded w-28 sm:w-32 lg:w-36 mt-2" />
          )}
        </div>

        {/* Cards Skeleton */}
        <div className="flex gap-3 sm:gap-4 lg:gap-5 overflow-x-auto pb-4 scrollbar-hide">
          {[...Array(cardCount)].map((_, i) => (
            <div 
              key={i} 
              className="flex-shrink-0 w-[140px] sm:w-[160px] md:w-[180px] lg:w-[200px] xl:w-[220px]"
            >
              {/* Poster Skeleton */}
              <div className="relative aspect-[2/3] skeleton-block rounded-xl sm:rounded-2xl overflow-hidden" />

              {/* Title Skeleton */}
              <div className="mt-2.5 sm:mt-3 h-4 skeleton-block rounded-lg w-3/4" />
              
              {/* Meta Skeleton */}
              <div className="mt-1.5 sm:mt-2 flex items-center gap-2">
                <div className="h-3 sm:h-3.5 skeleton-block rounded w-10" />
                <div className="w-1 h-1 rounded-full skeleton-block" />
                <div className="h-3 sm:h-3.5 skeleton-block rounded w-8" />
              </div>
            </div>
          ))}
        </div>

        {/* Dot Indicators Skeleton */}
        <div className="flex justify-center gap-1.5 sm:gap-2 mt-3 sm:mt-4">
          {[...Array(3)].map((_, i) => (
            <div 
              key={i} 
              className={cn(
                "h-1.5 rounded-full skeleton-block",
                i === 0 ? "w-8 sm:w-10" : "w-2"
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
});

ContentRowSkeleton.displayName = 'ContentRowSkeleton';

export default ContentRowSkeleton;
