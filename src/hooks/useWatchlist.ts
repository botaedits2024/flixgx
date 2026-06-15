import { useState, useEffect, useCallback } from 'react';

interface WatchlistItem {
  id: number;
  type: 'movie' | 'tv';
  title: string;
  poster_path: string | null;
  addedAt: number;
}

const STORAGE_KEY = 'watchlist';

export const useWatchlist = () => {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setWatchlist(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse watchlist:', e);
      }
    }
  }, []);

  const saveWatchlist = useCallback((items: WatchlistItem[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    setWatchlist(items);
  }, []);

  const isInWatchlist = useCallback(
    (id: number, type: 'movie' | 'tv') => {
      return watchlist.some((item) => item.id === id && item.type === type);
    },
    [watchlist]
  );

  const addToWatchlist = useCallback(
    (item: Omit<WatchlistItem, 'addedAt'>) => {
      if (!isInWatchlist(item.id, item.type)) {
        const newItem = { ...item, addedAt: Date.now() };
        saveWatchlist([...watchlist, newItem]);
        return true;
      }
      return false;
    },
    [watchlist, isInWatchlist, saveWatchlist]
  );

  const removeFromWatchlist = useCallback(
    (id: number, type: 'movie' | 'tv') => {
      const filtered = watchlist.filter(
        (item) => !(item.id === id && item.type === type)
      );
      saveWatchlist(filtered);
    },
    [watchlist, saveWatchlist]
  );

  const toggleWatchlist = useCallback(
    (item: Omit<WatchlistItem, 'addedAt'>) => {
      if (isInWatchlist(item.id, item.type)) {
        removeFromWatchlist(item.id, item.type);
        return false;
      } else {
        addToWatchlist(item);
        return true;
      }
    },
    [isInWatchlist, addToWatchlist, removeFromWatchlist]
  );

  return {
    watchlist,
    isInWatchlist,
    addToWatchlist,
    removeFromWatchlist,
    toggleWatchlist,
  };
};