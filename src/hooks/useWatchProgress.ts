import { useState, useEffect } from 'react';

export interface WatchProgress {
  id: number;
  type: 'movie' | 'tv';
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  progress: number; // 0-100
  lastWatched: number; // timestamp
  duration?: number; // in minutes
}

const STORAGE_KEY = 'watch-progress';

export const useWatchProgress = () => {
  const [watchProgress, setWatchProgress] = useState<WatchProgress[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setWatchProgress(JSON.parse(stored));
      } catch {
        setWatchProgress([]);
      }
    }
  }, []);

  const updateProgress = (item: Omit<WatchProgress, 'lastWatched'>) => {
    setWatchProgress(prev => {
      const existing = prev.find(p => p.id === item.id && p.type === item.type);
      let updated: WatchProgress[];
      
      if (existing) {
        updated = prev.map(p => 
          p.id === item.id && p.type === item.type
            ? { ...p, ...item, lastWatched: Date.now() }
            : p
        );
      } else {
        updated = [...prev, { ...item, lastWatched: Date.now() }];
      }
      
      // Remove completed items (100% progress)
      updated = updated.filter(p => p.progress < 100);
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const getProgress = (id: number, type: 'movie' | 'tv'): number => {
    const item = watchProgress.find(p => p.id === id && p.type === type);
    return item?.progress || 0;
  };

  const getContinueWatching = (): WatchProgress[] => {
    return [...watchProgress]
      .filter(p => p.progress > 0 && p.progress < 100)
      .sort((a, b) => b.lastWatched - a.lastWatched)
      .slice(0, 10);
  };

  const removeFromProgress = (id: number, type: 'movie' | 'tv') => {
    setWatchProgress(prev => {
      const updated = prev.filter(p => !(p.id === id && p.type === type));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  return {
    watchProgress,
    updateProgress,
    getProgress,
    getContinueWatching,
    removeFromProgress,
  };
};