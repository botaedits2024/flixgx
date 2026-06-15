import { useState, useEffect, useRef, useCallback } from 'react';
import { Lock, Unlock, Loader2, Shield, Gift, ExternalLink, Play, CheckCircle2, Sparkles, Zap, Eye } from 'lucide-react';

interface Offer {
  offer_id: string;
  anchor: string;
  url: string;
  conversion: string;
  payout?: string;
  image?: string;
}

interface ContentLockerProps {
  onUnlock: () => void;
  onClose: () => void;
  title?: string;
  posterPath?: string | null;
}

const ADBLUE_USER_ID = '321842';
const ADBLUE_API_KEY = 'cfe031daa224cb470f9d4c9a7a531982';

const ContentLocker = ({ onUnlock, onClose, title = "Premium Content", posterPath }: ContentLockerProps) => {
  const [showCountdown, setShowCountdown] = useState(false);
  const [countdownProgress, setCountdownProgress] = useState(0);
  const [showOffers, setShowOffers] = useState(false);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const checkIntervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const COUNTDOWN_DURATION = 3;

  const fetchOffers = useCallback(() => {
    setIsLoading(true);
    const callbackName = `adblue_callback_${Date.now()}`;
    const script = document.createElement('script');
    script.src = `https://d1y3y09sav47f5.cloudfront.net/public/offers/feed.php?user_id=${ADBLUE_USER_ID}&api_key=${ADBLUE_API_KEY}&s1=locker&s2=movie&callback=${callbackName}`;
    (window as any)[callbackName] = (data: Offer[]) => {
      setOffers(data.slice(0, 4));
      setIsLoading(false);
      delete (window as any)[callbackName];
      if (script.parentNode) script.parentNode.removeChild(script);
    };
    script.onerror = () => {
      setError('Failed to load offers');
      setIsLoading(false);
      delete (window as any)[callbackName];
    };
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    if (!showCountdown || showOffers) return;
    const startTime = Date.now();
    const endTime = startTime + COUNTDOWN_DURATION * 1000;
    const interval = setInterval(() => {
      const now = Date.now();
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / (COUNTDOWN_DURATION * 1000) * 100, 100);
      setCountdownProgress(progress);
      if (now >= endTime) {
        clearInterval(interval);
        setShowOffers(true);
        fetchOffers();
      }
    }, 50);
    return () => clearInterval(interval);
  }, [showCountdown, showOffers, fetchOffers]);

  useEffect(() => {
    if (!showOffers) return;
    const checkLeads = () => {
      const callbackName = `adblue_leads_${Date.now()}`;
      const script = document.createElement('script');
      script.src = `https://d1y3y09sav47f5.cloudfront.net/public/external/check2.php?testing=0&callback=${callbackName}`;
      (window as any)[callbackName] = (leads: any[]) => {
        if (leads && leads.length > 0) {
          setIsUnlocked(true);
          if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
          setTimeout(() => onUnlock(), 1500);
        }
        delete (window as any)[callbackName];
        if (script.parentNode) script.parentNode.removeChild(script);
      };
      document.body.appendChild(script);
    };
    checkLeads();
    checkIntervalRef.current = setInterval(checkLeads, 15000);
    return () => {
      if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
    };
  }, [showOffers, onUnlock]);

  const handleUnlockClick = () => setShowCountdown(true);
  const handleOfferClick = (offer: Offer) => window.open(offer.url, '_blank');

  const circleR = 42;
  const circleCirc = 2 * Math.PI * circleR;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
      <style>{`
        @keyframes scanline { 0% { top: -2px; } 100% { top: 100%; } }
        @keyframes glow-shift { 0%, 100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
        @keyframes loading-bar { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }
      `}</style>

      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/85 backdrop-blur-xl" />
      {posterPath && (
        <div
          className="absolute inset-0 opacity-20 bg-cover bg-center animate-pulse"
          style={{ backgroundImage: `url(https://image.tmdb.org/t/p/w780${posterPath})`, filter: 'blur(40px) saturate(1.5)', animationDuration: '8s' }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/50" />

      {/* Floating bokeh */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-64 h-64 rounded-full bg-amber-500/[0.03] -top-20 -right-20 animate-pulse" style={{ animationDuration: '6s' }} />
        <div className="absolute w-48 h-48 rounded-full bg-blue-500/[0.03] -bottom-10 -left-10 animate-pulse" style={{ animationDuration: '8s' }} />
      </div>

      <div className="relative w-full max-w-[440px] my-8">
        {/* Outer glow border */}
        <div className="absolute -inset-px rounded-[26px] bg-gradient-to-b from-white/[0.12] via-white/[0.04] to-transparent" />

        {/* Card */}
        <div className="relative rounded-[25px] overflow-hidden shadow-[0_0_100px_-30px_rgba(234,179,8,0.2),0_25px_60px_-15px_rgba(0,0,0,0.7)]">
          <div className="absolute inset-0 bg-gradient-to-b from-[#1a1a1e] via-[#111114] to-[#0a0a0c]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_center,rgba(234,179,8,0.06),transparent_50%)]" />

          <div className="relative">
            {/* Hero poster */}
            {!showOffers && !isUnlocked && posterPath && (
              <div className="relative h-52 overflow-hidden">
                <img
                  src={`https://image.tmdb.org/t/p/w780${posterPath}`}
                  alt={title}
                  className="w-full h-full object-cover object-top scale-110"
                  style={{ filter: 'brightness(0.7)', animation: 'pulse 12s ease-in-out infinite' }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111114] via-[#111114]/70 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-transparent h-20" />

                {/* Scan line */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                  <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" style={{ animation: 'scanline 3s linear infinite' }} />
                </div>

                {/* Animated lock */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative">
                    <div className="absolute -inset-4 rounded-full border border-white/10 animate-ping" style={{ animationDuration: '3s' }} />
                    <div className="absolute -inset-2 rounded-full border border-white/5 animate-ping" style={{ animationDuration: '3s', animationDelay: '0.5s' }} />
                    <div className="relative w-16 h-16 rounded-full bg-black/60 border-2 border-white/20 flex items-center justify-center backdrop-blur-md shadow-[0_0_30px_rgba(234,179,8,0.15)]">
                      <Lock className="w-6 h-6 text-white/90" />
                    </div>
                  </div>
                </div>

                {/* Premium badge */}
                <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/10">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-white/80 text-[10px] font-medium uppercase tracking-wider">Premium</span>
                </div>
              </div>
            )}

            {/* Content */}
            <div className="px-6 pt-5 pb-7">
              {/* Success */}
              {isUnlocked && (
                <div className="py-10 text-center">
                  <div className="relative w-24 h-24 mx-auto mb-5">
                    <div className="absolute inset-0 rounded-full bg-emerald-500/10 animate-ping" />
                    <div className="relative w-full h-full rounded-full bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 border-2 border-emerald-500/30 flex items-center justify-center">
                      <CheckCircle2 className="w-12 h-12 text-emerald-400" />
                    </div>
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">You're In!</h2>
                  <p className="text-emerald-400/80 text-sm mb-4">Content unlocked successfully</p>
                  <div className="w-32 h-1.5 mx-auto rounded-full bg-white/[0.06] overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full w-full" style={{ animation: 'loading-bar 1.5s ease-in-out infinite' }} />
                  </div>
                </div>
              )}

              {/* Initial */}
              {!showCountdown && !showOffers && !isUnlocked && (
                <>
                  <div className="text-center mb-6">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/15 mb-4">
                      <Shield className="w-3 h-3 text-amber-400" />
                      <span className="text-amber-400/90 text-[10px] font-semibold uppercase tracking-[0.15em]">Verification Required</span>
                    </div>
                    <h2 className="text-white text-[22px] font-bold tracking-tight mb-2">One Step Away</h2>
                    <p className="text-zinc-400 text-[13px] leading-relaxed max-w-[280px] mx-auto">
                      Verify you're human to stream <span className="text-white/90 font-medium">{title}</span> instantly
                    </p>
                  </div>

                  {/* Feature pills */}
                  <div className="flex items-center justify-center gap-2 mb-6 flex-wrap">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06]">
                      <Play className="w-3 h-3 text-emerald-400" />
                      <span className="text-zinc-400 text-[11px] font-medium">4K HDR</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06]">
                      <Zap className="w-3 h-3 text-amber-400" />
                      <span className="text-zinc-400 text-[11px] font-medium">Instant</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06]">
                      <Eye className="w-3 h-3 text-blue-400" />
                      <span className="text-zinc-400 text-[11px] font-medium">Ad-Free</span>
                    </div>
                  </div>

                  {/* Social proof */}
                  <div className="flex items-center justify-center gap-2 mb-5">
                    <div className="flex -space-x-2">
                      {[0, 1, 2, 3].map(i => (
                        <div key={i} className="w-6 h-6 rounded-full bg-gradient-to-br from-zinc-600 to-zinc-800 border-2 border-[#111114] flex items-center justify-center text-[8px]">
                          👤
                        </div>
                      ))}
                    </div>
                    <span className="text-zinc-500 text-[11px]">
                      <span className="text-zinc-300 font-medium">2.4k+</span> watched today
                    </span>
                  </div>

                  {/* CTA with glow */}
                  <div className="relative group">
                    <div
                      className="absolute -inset-0.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 rounded-2xl opacity-60 group-hover:opacity-100 blur-sm transition-opacity duration-300"
                      style={{ backgroundSize: '200% 200%', animation: 'glow-shift 3s ease infinite' }}
                    />
                    <button
                      onClick={handleUnlockClick}
                      className="relative w-full py-4 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black font-bold rounded-xl transition-all duration-200 active:scale-[0.97] flex items-center justify-center gap-2.5 text-[15px]"
                    >
                      <Unlock className="w-[18px] h-[18px]" />
                      Continue to Watch
                    </button>
                  </div>

                  <p className="text-zinc-600 text-[10px] text-center mt-4 leading-relaxed flex items-center justify-center gap-1.5">
                    <Shield className="w-3 h-3" />
                    Quick &amp; secure · Less than 60 seconds
                  </p>
                </>
              )}

              {/* Countdown */}
              {showCountdown && !showOffers && !isUnlocked && (
                <div className="py-6">
                  <div className="flex justify-center mb-6">
                    <div className="relative w-24 h-24">
                      <div className="absolute inset-0 rounded-full bg-amber-500/5 animate-pulse" />
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
                        <circle cx="48" cy="48" r={circleR} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="3" />
                        <circle
                          cx="48" cy="48" r={circleR} fill="none"
                          stroke="url(#pg)"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeDasharray={circleCirc}
                          strokeDashoffset={circleCirc * (1 - countdownProgress / 100)}
                          className="transition-all duration-100 ease-linear"
                          style={{ filter: 'drop-shadow(0 0 6px rgba(234,179,8,0.4))' }}
                        />
                        <defs>
                          <linearGradient id="pg" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#f59e0b" />
                            <stop offset="50%" stopColor="#f97316" />
                            <stop offset="100%" stopColor="#22c55e" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-white text-2xl font-bold tabular-nums leading-none">
                          {Math.ceil(COUNTDOWN_DURATION - countdownProgress / 100 * COUNTDOWN_DURATION)}
                        </span>
                        <span className="text-zinc-500 text-[9px] uppercase tracking-wider mt-1">sec</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-white/90 text-sm text-center font-semibold mb-1">Finding the best offers...</p>
                  <p className="text-zinc-500 text-xs text-center">Hang tight, this is quick</p>
                  <div className="flex items-center justify-center gap-1 mt-4">
                    {[0, 1, 2].map(i => (
                      <div key={i} className="w-1.5 h-1.5 rounded-full bg-amber-400/60 animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                  </div>
                </div>
              )}

              {/* Offers */}
              {showOffers && !isUnlocked && (
                <>
                  <div className="text-center mb-5">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-3">
                      <Sparkles className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400 text-[10px] font-semibold uppercase tracking-wider">Almost There</span>
                    </div>
                    <h2 className="text-white text-lg font-bold mb-1">Complete 1 Offer to Watch</h2>
                    <p className="text-zinc-500 text-[12px]">Pick any offer — your content unlocks instantly</p>
                  </div>

                  {isLoading ? (
                    <div className="text-center py-10">
                      <div className="relative w-12 h-12 mx-auto mb-4">
                        <div className="absolute inset-0 rounded-full border-2 border-amber-500/20" />
                        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-amber-400 animate-spin" />
                      </div>
                      <p className="text-zinc-500 text-sm">Loading offers...</p>
                    </div>
                  ) : error ? (
                    <div className="text-center py-8">
                      <p className="text-red-400 text-sm">{error}</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {offers.map((offer, index) => (
                        <button
                          key={offer.offer_id || index}
                          onClick={() => handleOfferClick(offer)}
                          className="w-full p-4 bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.06] hover:border-amber-500/25 rounded-2xl transition-all duration-300 flex items-center gap-4 text-left group hover:shadow-[0_0_20px_-8px_rgba(234,179,8,0.15)] hover:-translate-y-0.5"
                        >
                          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-amber-600/20 group-hover:shadow-amber-500/30 transition-all group-hover:scale-105">
                            <Gift className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-white/90 font-medium text-[13px] line-clamp-2 group-hover:text-white transition-colors leading-snug">
                              {offer.anchor}
                            </p>
                            <p className="text-zinc-600 text-[11px] mt-1 flex items-center gap-1">
                              <Zap className="w-3 h-3 text-amber-500/50" />
                              {offer.conversion || 'Complete to unlock'}
                            </p>
                          </div>
                          <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-white/[0.04] group-hover:bg-amber-500/10 flex items-center justify-center transition-all">
                            <ExternalLink className="w-3.5 h-3.5 text-zinc-600 group-hover:text-amber-400 transition-colors" />
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="mt-5 pt-4 border-t border-white/[0.04]">
                    <div className="flex items-center justify-center gap-2 text-zinc-600 text-[11px]">
                      <div className="relative w-4 h-4">
                        <div className="absolute inset-0 rounded-full border border-zinc-700" />
                        <div className="absolute inset-0 rounded-full border border-transparent border-t-zinc-500 animate-spin" />
                      </div>
                      <span>Detecting completion automatically...</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContentLocker;
