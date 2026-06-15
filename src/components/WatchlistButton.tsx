import { useState, useEffect } from 'react';
import { Plus, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface WatchlistButtonProps {
  isInWatchlist: boolean;
  onToggle: () => void;
  className?: string;
  variant?: 'default' | 'hero';
}

const WatchlistButton = ({ 
  isInWatchlist, 
  onToggle, 
  className,
  variant = 'default'
}: WatchlistButtonProps) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [showPulse, setShowPulse] = useState(false);
  const [prevState, setPrevState] = useState(isInWatchlist);

  useEffect(() => {
    if (prevState !== isInWatchlist) {
      setIsAnimating(true);
      if (isInWatchlist) {
        setShowPulse(true);
        setTimeout(() => setShowPulse(false), 600);
      }
      setTimeout(() => setIsAnimating(false), 400);
      setPrevState(isInWatchlist);
    }
  }, [isInWatchlist, prevState]);

  const handleClick = () => {
    onToggle();
  };

  return (
    <div className="relative">
      {/* Pulse ring effect when adding */}
      {showPulse && (
        <div className="absolute inset-0 rounded-full border-2 border-green-500 animate-pulse-ring pointer-events-none" />
      )}
      
      <Button 
        variant="outline" 
        onClick={handleClick}
        className={cn(
          "relative overflow-hidden transition-all duration-300",
          variant === 'hero' && "border-white/30 bg-transparent text-white hover:bg-white/10 px-6 py-5 text-sm font-semibold rounded-full gap-2",
          isInWatchlist && "border-green-500 text-green-500 hover:border-green-400 hover:text-green-400",
          isAnimating && (isInWatchlist ? "animate-watchlist-add" : "animate-watchlist-remove"),
          className
        )}
      >
        {/* Icon container with animation */}
        <span className="relative w-4 h-4">
          {/* Plus icon */}
          <Plus 
            className={cn(
              "w-4 h-4 absolute inset-0 transition-all duration-300",
              isInWatchlist ? "opacity-0 scale-0 rotate-180" : "opacity-100 scale-100 rotate-0"
            )} 
          />
          {/* Check icon */}
          <Check 
            className={cn(
              "w-4 h-4 absolute inset-0 transition-all duration-300",
              isInWatchlist ? "opacity-100 scale-100 rotate-0" : "opacity-0 scale-0 -rotate-180"
            )} 
          />
        </span>
        
        {/* Text with smooth transition */}
        <span className="relative overflow-hidden">
          <span 
            className={cn(
              "inline-block transition-all duration-300",
              isAnimating && "transform"
            )}
          >
            {isInWatchlist ? 'In Watchlist' : 'Subscribe'}
          </span>
        </span>

        {/* Success shimmer effect */}
        {isInWatchlist && isAnimating && (
          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-green-500/20 to-transparent animate-shimmer" />
        )}
      </Button>
    </div>
  );
};

export default WatchlistButton;