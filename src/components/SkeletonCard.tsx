import { memo } from 'react';
import { cn } from '@/lib/utils';

interface SkeletonCardProps {
  variant?: 'poster' | 'backdrop' | 'profile';
  className?: string;
  showMeta?: boolean;
}

const SkeletonCard = memo(({ 
  variant = 'poster', 
  className,
  showMeta = false 
}: SkeletonCardProps) => {
  const aspectRatios = {
    poster: 'aspect-[2/3]',
    backdrop: 'aspect-video',
    profile: 'aspect-square rounded-full',
  };

  return (
    <div className={cn("flex-shrink-0", className)}>
      {/* Card Skeleton */}
      <div
        className={cn(
          'relative overflow-hidden rounded-xl sm:rounded-2xl skeleton-block',
          aspectRatios[variant]
        )}
      />

      {/* Meta Skeleton */}
      {showMeta && (
        <div className="mt-2.5 sm:mt-3 space-y-1.5">
          <div className="h-4 skeleton-block rounded-lg w-3/4" />
          <div className="h-3 skeleton-block rounded w-1/2" />
        </div>
      )}
    </div>
  );
});

SkeletonCard.displayName = 'SkeletonCard';

export default SkeletonCard;
