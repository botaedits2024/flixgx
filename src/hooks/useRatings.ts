import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';

const STORAGE_KEY = 'user_ratings';

interface StoredRating {
  mediaId: number;
  mediaType: 'movie' | 'tv';
  rating: number;
}

const loadAll = (): StoredRating[] => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

const saveAll = (ratings: StoredRating[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ratings));
};

export const useRatings = (mediaId?: number, mediaType?: 'movie' | 'tv') => {
  const [userRating, setUserRating] = useState<number | null>(null);
  const [isLoading] = useState(false);

  useEffect(() => {
    if (!mediaId || !mediaType) return;
    const all = loadAll();
    const found = all.find(r => r.mediaId === mediaId && r.mediaType === mediaType);
    setUserRating(found?.rating ?? null);
  }, [mediaId, mediaType]);

  const rateMedia = useCallback(async (rating: number) => {
    if (!mediaId || !mediaType) return false;
    const all = loadAll().filter(r => !(r.mediaId === mediaId && r.mediaType === mediaType));
    all.push({ mediaId, mediaType, rating });
    saveAll(all);
    setUserRating(rating);
    toast.success('Rating saved!');
    return true;
  }, [mediaId, mediaType]);

  const removeRating = useCallback(async () => {
    if (!mediaId || !mediaType) return;
    const all = loadAll().filter(r => !(r.mediaId === mediaId && r.mediaType === mediaType));
    saveAll(all);
    setUserRating(null);
    toast.info('Rating removed');
  }, [mediaId, mediaType]);

  return {
    userRating,
    averageRating: null as null | { average: number; count: number },
    isLoading,
    rateMedia,
    removeRating,
  };
};
