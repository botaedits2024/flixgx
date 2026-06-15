import { useState, useCallback } from 'react';

const UNLOCKED_STORAGE_KEY = 'content_unlocked';
const UNLOCK_DURATION = 24 * 60 * 60 * 1000; // 24 hours

interface UseContentLockerReturn {
  isLocked: boolean;
  showLocker: boolean;
  openLocker: () => void;
  closeLocker: () => void;
  unlock: () => void;
  checkLockStatus: () => boolean;
}

export const useContentLocker = (): UseContentLockerReturn => {
  const [showLocker, setShowLocker] = useState(false);
  
  const checkLockStatus = useCallback((): boolean => {
    try {
      const unlockedData = localStorage.getItem(UNLOCKED_STORAGE_KEY);
      if (!unlockedData) return true;
      
      const { timestamp } = JSON.parse(unlockedData);
      const now = Date.now();
      
      // Check if unlock has expired
      if (now - timestamp > UNLOCK_DURATION) {
        localStorage.removeItem(UNLOCKED_STORAGE_KEY);
        return true;
      }
      
      return false;
    } catch {
      return true;
    }
  }, []);
  
  const [isLocked, setIsLocked] = useState(checkLockStatus);
  
  const openLocker = useCallback(() => {
    if (isLocked) {
      setShowLocker(true);
    }
  }, [isLocked]);
  
  const closeLocker = useCallback(() => {
    setShowLocker(false);
  }, []);
  
  const unlock = useCallback(() => {
    try {
      localStorage.setItem(UNLOCKED_STORAGE_KEY, JSON.stringify({
        timestamp: Date.now()
      }));
      setIsLocked(false);
      setShowLocker(false);
    } catch (e) {
      console.error('Failed to save unlock status:', e);
    }
  }, []);
  
  return {
    isLocked,
    showLocker,
    openLocker,
    closeLocker,
    unlock,
    checkLockStatus
  };
};

export default useContentLocker;
