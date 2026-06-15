import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';

interface Review {
  id: string;
  userId: string;
  displayName: string | null;
  title: string;
  content: string;
  upvotes: number;
  downvotes: number;
  createdAt: string;
  isOwn: boolean;
  mediaId: number;
  mediaType: 'movie' | 'tv';
}

const STORAGE_KEY = 'user_reviews';

const loadAll = (): Review[] => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

const saveAll = (reviews: Review[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
};

export const useReviews = (mediaId?: number, mediaType?: 'movie' | 'tv') => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading] = useState(false);

  useEffect(() => {
    if (!mediaId || !mediaType) return;
    const all = loadAll();
    setReviews(all.filter(r => r.mediaId === mediaId && r.mediaType === mediaType));
  }, [mediaId, mediaType]);

  const addReview = useCallback(async (title: string, content: string) => {
    if (!mediaId || !mediaType) return false;
    const newReview: Review = {
      id: crypto.randomUUID(),
      userId: 'local',
      displayName: 'You',
      title,
      content,
      upvotes: 0,
      downvotes: 0,
      createdAt: new Date().toISOString(),
      isOwn: true,
      mediaId,
      mediaType,
    };
    const all = loadAll();
    all.unshift(newReview);
    saveAll(all);
    setReviews(prev => [newReview, ...prev]);
    toast.success('Review submitted!');
    return true;
  }, [mediaId, mediaType]);

  const deleteReview = useCallback(async (reviewId: string) => {
    const all = loadAll().filter(r => r.id !== reviewId);
    saveAll(all);
    setReviews(prev => prev.filter(r => r.id !== reviewId));
    toast.info('Review deleted');
  }, []);

  return { reviews, isLoading, addReview, deleteReview };
};
