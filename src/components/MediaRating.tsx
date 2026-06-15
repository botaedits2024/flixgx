import { useRatings } from '@/hooks/useRatings';
import StarRating from './StarRating';
import { cn } from '@/lib/utils';

interface MediaRatingProps {
  mediaId: number;
  mediaType: 'movie' | 'tv';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const MediaRating = ({ mediaId, mediaType, size = 'md', className }: MediaRatingProps) => {
  const { userRating, rateMedia, removeRating, isLoading } = useRatings(mediaId, mediaType);

  const handleRate = async (rating: number) => {
    if (userRating === rating) {
      await removeRating();
    } else {
      await rateMedia(rating);
    }
  };

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">Your Rating</p>
          <StarRating
            rating={userRating}
            onRate={handleRate}
            readonly={isLoading}
            size={size}
            showValue={!!userRating}
          />
        </div>
      </div>
    </div>
  );
};

export default MediaRating;
