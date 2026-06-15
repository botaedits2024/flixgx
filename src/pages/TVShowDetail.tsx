import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Play, ArrowLeft, Star, Calendar, Users, Tv, Share2, Info, Volume2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import SEO, { generateTVShowSchema, generateBreadcrumbSchema } from '@/components/SEO';
import TrailerModal from '@/components/TrailerModal';
import BackgroundTrailer from '@/components/BackgroundTrailer';
import CastSection from '@/components/CastSection';
import WatchlistButton from '@/components/WatchlistButton';
import MediaRating from '@/components/MediaRating';
import ReviewSection from '@/components/ReviewSection';
import ShareModal from '@/components/ShareModal';
import { useWatchlist } from '@/hooks/useWatchlist';
import { useContentLocker } from '@/hooks/useContentLocker';
import { useParallax } from '@/hooks/useParallax';
import { hasCustomVideo } from '@/lib/videoConfig'; // kept for potential future use
import { getSeriesById } from '@/lib/contentConfig';
import { toast } from 'sonner';
import { 
  fetchTVShowDetails, 
  fetchTVShowCredits, 
  fetchSeasonEpisodes, 
  fetchTVShowLogo, 
  fetchTVShowVideos, 
  getTrailerKey, 
  getBackdropUrl, 
  getStillUrl, 
  getLogoUrl,
  getImageUrl
} from '@/lib/tmdb';

const TVShowDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const tvId = parseInt(id || '0');
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [selectedEpisodeIndex, setSelectedEpisodeIndex] = useState(0);
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const { isLocked, unlock } = useContentLocker();
  const { transform: parallaxTransform } = useParallax(0.3);
  
  const hasVideo = true; // All shows now use company video or custom video
  const configSeries = getSeriesById(tvId);

  const { data: show, isLoading: showLoading } = useQuery({
    queryKey: ['tvshow', tvId],
    queryFn: () => fetchTVShowDetails(tvId),
    enabled: !!tvId,
  });

  const { data: credits } = useQuery({
    queryKey: ['tvshow-credits', tvId],
    queryFn: () => fetchTVShowCredits(tvId),
    enabled: !!tvId,
  });

  const { data: season } = useQuery({
    queryKey: ['season', tvId, selectedSeason],
    queryFn: () => fetchSeasonEpisodes(tvId, selectedSeason),
    enabled: !!tvId,
  });

  const { data: logoPath } = useQuery({
    queryKey: ['tvshow-logo', tvId],
    queryFn: () => fetchTVShowLogo(tvId),
    enabled: !!tvId,
  });

  const { data: videos } = useQuery({
    queryKey: ['tvshow-videos', tvId],
    queryFn: () => fetchTVShowVideos(tvId),
    enabled: !!tvId,
  });

  if (showLoading || !show) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          <span className="text-muted-foreground text-sm font-medium">Loading...</span>
        </div>
      </div>
    );
  }

  const year = show.first_air_date?.split('-')[0] || '';
  const genres = show.genres?.map(g => g.name).slice(0, 3) || [];
  const rating = show.vote_average?.toFixed(1) || '0.0';
  const ratingPercent = Math.round((show.vote_average || 0) * 10);
  const creators = show.created_by?.map(c => c.name).join(', ') || 'Unknown';
  const stars = credits?.cast?.slice(0, 3).map(c => c.name).join(', ') || '';
  const inWatchlist = isInWatchlist(tvId, 'tv');

  const handlePlayClick = () => {
    if (hasVideo || trailerKey) {
      setTrailerOpen(true);
    } else {
      toast.error('No video available for this show');
    }
  };
  
  const handleWatchlistClick = () => {
    const added = toggleWatchlist({
      id: tvId,
      type: 'tv',
      title: show.name,
      poster_path: show.poster_path
    });
    if (added) {
      toast.success('Added to watchlist');
    } else {
      toast.info('Removed from watchlist');
    }
  };
  
  const handleEpisodeClick = (episodeIndex: number) => {
    if (hasVideo) {
      setSelectedEpisodeIndex(episodeIndex);
      setTrailerOpen(true);
    } else if (trailerKey) {
      setTrailerOpen(true);
    } else {
      toast.info('Episode playback not available');
    }
  };
  
  const trailerKey = videos ? getTrailerKey(videos) : null;
  const trailerUrl = trailerKey ? `https://www.youtube.com/embed/${trailerKey}` : undefined;

  const tvShowSchema = generateTVShowSchema({
    id: show.id,
    name: show.name,
    description: show.overview || '',
    image: getBackdropUrl(show.backdrop_path),
    posterImage: getImageUrl(show.poster_path),
    startDate: show.first_air_date,
    endDate: show.last_air_date,
    rating: show.vote_average,
    ratingCount: show.vote_count,
    creators: show.created_by?.map(c => c.name),
    actors: credits?.cast?.slice(0, 8).map(c => c.name),
    numberOfSeasons: show.number_of_seasons,
    numberOfEpisodes: show.number_of_episodes,
    genre: genres,
    trailerUrl,
    status: show.status,
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: typeof window !== 'undefined' ? window.location.origin : '' },
    { name: 'TV Shows', url: `${typeof window !== 'undefined' ? window.location.origin : ''}/categories` },
    { name: show.name, url: typeof window !== 'undefined' ? window.location.href : '' },
  ]);

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={`${show.name} (${year}) - Watch All ${show.number_of_seasons} Seasons`}
        description={show.overview?.slice(0, 155) || `Watch ${show.name} on StreamFlix. ${show.number_of_seasons} seasons, ${show.number_of_episodes} episodes. ${genres.join(', ')}.`}
        image={getBackdropUrl(show.backdrop_path)}
        type="video.tv_show"
        keywords={[show.name, ...genres, 'TV show', 'series', 'watch online', 'streaming', year]}
        structuredData={[tvShowSchema, breadcrumbSchema]}
      />
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-[100svh] lg:min-h-screen overflow-hidden">
        {/* Background Image with Parallax */}
        <div 
          className="absolute inset-0 bg-cover bg-center scale-105"
          style={{ 
            backgroundImage: `url(${getBackdropUrl(show.backdrop_path)})`,
            transform: parallaxTransform,
          }}
        />
        
        {/* Background Trailer Autoplay */}
        <BackgroundTrailer trailerKey={trailerKey} onOpenTrailer={() => setTrailerOpen(true)} />
        
        {/* Premium Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/95 to-background/40 lg:via-background/80 lg:to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-background/20" />
        
        {/* Noise texture overlay */}
        <div className="absolute inset-0 opacity-[0.015] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIiB4PSIwIiB5PSIwIj48ZmVUdXJidWxlbmNlIGJhc2VGcmVxdWVuY3k9Ii43NSIgc3RpdGNoVGlsZXM9InN0aXRjaCIgdHlwZT0iZnJhY3RhbE5vaXNlIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPjwvZmlsdGVyPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbHRlcj0idXJsKCNhKSIvPjwvc3ZnPg==')]" />

        {/* Content Container */}
        <div className="relative min-h-[100svh] lg:min-h-screen flex flex-col">
          {/* Back Button */}
          <div className="pt-20 sm:pt-24 lg:pt-28 px-4 sm:px-6 lg:px-8 xl:px-12">
            <button 
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 text-foreground/60 hover:text-foreground transition-all group"
            >
              <div className="p-2 rounded-full bg-foreground/5 backdrop-blur-sm border border-foreground/10 group-hover:bg-foreground/10 group-hover:border-foreground/20 transition-all">
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className="text-sm sm:text-base font-medium hidden sm:inline">Back</span>
            </button>
          </div>

          {/* Main Content */}
          <div className="flex-1 flex items-end lg:items-center px-4 sm:px-6 lg:px-8 xl:px-12 pb-8 pt-32 sm:pb-12 lg:py-12">
            <div className="w-full max-w-5xl mx-auto lg:text-center">
              
              {/* Badges */}
              <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-start lg:justify-center mb-4 sm:mb-5 animate-fade-in" style={{ animationDelay: '0.1s' }}>
                <span className="px-3 py-1.5 rounded-full bg-gradient-to-r from-primary/20 to-primary/10 border border-primary/30 text-xs sm:text-sm font-semibold tracking-wider text-primary">
                  TV SERIES
                </span>
                <span className="px-2.5 py-1 bg-foreground/5 backdrop-blur-sm text-foreground/80 text-xs font-medium rounded-md border border-foreground/10">4K</span>
                <span className="px-2.5 py-1 bg-foreground/5 backdrop-blur-sm text-foreground/80 text-xs font-medium rounded-md border border-foreground/10">HDR</span>
                <span className="px-2.5 py-1 bg-foreground/5 backdrop-blur-sm text-foreground/80 text-xs font-medium rounded-md border border-foreground/10">
                  <Volume2 className="w-3 h-3 inline mr-1" />
                  ATMOS
                </span>
              </div>

              {/* Title */}
              <div className="mb-4 sm:mb-5 animate-fade-in" style={{ animationDelay: '0.2s' }}>
                {logoPath ? (
                  <img 
                    src={getLogoUrl(logoPath)} 
                    alt={show.name}
                    className="max-w-[280px] sm:max-w-md lg:max-w-2xl h-auto max-h-20 sm:max-h-28 lg:max-h-32 object-contain drop-shadow-2xl lg:mx-auto"
                  />
                ) : (
                  <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-display font-bold text-foreground leading-[1.1] tracking-tight">
                    {show.name}
                  </h1>
                )}
              </div>

              {/* Meta Info Row */}
              <div className="flex items-center gap-2 sm:gap-3 text-foreground/60 text-xs sm:text-sm flex-wrap justify-start lg:justify-center mb-4 sm:mb-5 animate-fade-in" style={{ animationDelay: '0.3s' }}>
                <span className="text-foreground font-semibold">{show.number_of_seasons} Season{show.number_of_seasons > 1 ? 's' : ''}</span>
                <span className="w-1 h-1 rounded-full bg-foreground/30" />
                <span>{year}</span>
                <span className="w-1 h-1 rounded-full bg-foreground/30" />
                {genres.slice(0, 3).map((genre, i) => (
                  <React.Fragment key={i}>
                    <span className="text-foreground/70">{genre}</span>
                    {i < Math.min(genres.length, 3) - 1 && <span className="w-1 h-1 rounded-full bg-foreground/30" />}
                  </React.Fragment>
                ))}
              </div>

              {/* Ratings Row */}
              <div className="flex items-center gap-3 justify-start lg:justify-center mb-4 sm:mb-5 animate-fade-in" style={{ animationDelay: '0.35s' }}>
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-yellow-500/10 border border-yellow-500/20 backdrop-blur-sm">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="text-foreground font-bold">{rating}</span>
                  <span className="text-foreground/50 text-xs">IMDb</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/20 backdrop-blur-sm">
                  <span>🍅</span>
                  <span className="text-foreground font-bold">{ratingPercent}%</span>
                </div>
              </div>

              {/* Description */}
              <p className="text-foreground/70 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl lg:mx-auto line-clamp-3 sm:line-clamp-none mb-6 sm:mb-8 animate-fade-in" style={{ animationDelay: '0.4s' }}>
                {show.overview}
              </p>

              {/* CTA Buttons */}
              <div className="flex items-center gap-3 sm:gap-4 justify-start lg:justify-center mb-6 sm:mb-8 animate-fade-in" style={{ animationDelay: '0.45s' }}>
                <Button 
                  onClick={handlePlayClick}
                  size="lg"
                  className="relative bg-gradient-to-r from-primary to-yellow-500 hover:from-primary/90 hover:to-yellow-500/90 text-primary-foreground px-6 sm:px-10 py-6 sm:py-7 text-sm sm:text-base font-bold rounded-xl gap-2 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-primary/25"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>Play S1 E1</span>
                </Button>
                
                <WatchlistButton
                  isInWatchlist={inWatchlist}
                  onToggle={handleWatchlistClick}
                  variant="hero"
                />
                
                <Button
                  onClick={() => setShareOpen(true)}
                  variant="outline"
                  size="icon"
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-foreground/5 hover:bg-foreground/10 border-foreground/10 hover:border-foreground/20 backdrop-blur-sm transition-all hover:scale-105"
                >
                  <Share2 className="w-5 h-5 text-foreground" />
                </Button>
              </div>

              {/* Quick Info */}
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 justify-start lg:justify-center text-sm animate-fade-in" style={{ animationDelay: '0.5s' }}>
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-primary" />
                  <span className="text-foreground/50">Creator:</span>
                  <span className="text-foreground font-medium">{creators}</span>
                </div>
                
                {stars && (
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-foreground/50" />
                    <span className="text-foreground/50">Starring:</span>
                    <span className="text-foreground font-medium">{stars}</span>
                  </div>
                )}
                
                <div className="flex items-center gap-2">
                  <Tv className="w-4 h-4 text-foreground/50" />
                  <span className="text-foreground/50">Episodes:</span>
                  <span className="text-foreground font-medium">{show.number_of_episodes}</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-foreground/50" />
                  <span className="text-foreground/50">Status:</span>
                  <span className="text-foreground font-medium">{show.status}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content Sections */}
      <div className="relative bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-12 lg:py-20 space-y-16 lg:space-y-24">
          
          {/* Cast Section */}
          {credits?.cast && credits.cast.length > 0 && (
            <CastSection cast={credits.cast} />
          )}

          {/* Episodes Section */}
          <section className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 lg:mb-8">
              <div className="flex items-center gap-4">
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-display tracking-wider text-foreground">
                  Episodes
                </h2>
                <div className="hidden sm:block flex-1 h-px bg-gradient-to-r from-primary/50 to-transparent min-w-[60px]" />
              </div>
              
              {/* Season Selector */}
              <div className="flex items-center gap-3">
                <Tv className="w-4 h-4 text-foreground/40" />
                <select 
                  value={selectedSeason} 
                  onChange={e => setSelectedSeason(Number(e.target.value))}
                  className="bg-foreground/5 text-foreground border border-foreground/10 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer backdrop-blur-sm transition-all hover:bg-foreground/10"
                >
                  {Array.from({ length: show.number_of_seasons }, (_, i) => i + 1).map(seasonNum => (
                    <option key={seasonNum} value={seasonNum} className="bg-background text-foreground">
                      Season {seasonNum}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Episodes Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {season?.episodes?.map((episode, index) => (
                <div 
                  key={episode.id}
                  onClick={() => handleEpisodeClick(index)}
                  className="group cursor-pointer rounded-xl overflow-hidden bg-foreground/5 border border-foreground/10 hover:border-primary/30 hover:bg-foreground/10 transition-all duration-300"
                >
                  {/* Episode Thumbnail */}
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={getStillUrl(episode.still_path)}
                      alt={episode.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    
                    {/* Play Button */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-primary to-yellow-500 flex items-center justify-center shadow-xl shadow-primary/30 transform scale-75 group-hover:scale-100 transition-transform duration-300">
                        <Play className="w-5 h-5 text-primary-foreground fill-current ml-0.5" />
                      </div>
                    </div>
                    
                    {/* Episode Number */}
                    <div className="absolute top-2 left-2 px-2 py-1 rounded-md bg-black/60 backdrop-blur-sm text-foreground text-xs font-medium">
                      E{episode.episode_number}
                    </div>
                    
                    {/* Runtime */}
                    {episode.runtime && (
                      <div className="absolute bottom-2 right-2 flex items-center gap-1 px-2 py-1 rounded-md bg-black/60 backdrop-blur-sm text-foreground/80 text-xs">
                        <Clock className="w-3 h-3" />
                        {episode.runtime}m
                      </div>
                    )}
                  </div>
                  
                  {/* Episode Info */}
                  <div className="p-4">
                    <h3 className="text-foreground font-medium text-sm lg:text-base line-clamp-1 group-hover:text-primary transition-colors">
                      {episode.name}
                    </h3>
                    {episode.overview && (
                      <p className="text-foreground/50 text-xs mt-1.5 line-clamp-2">
                        {episode.overview}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Rating Section */}
          <section className="animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center gap-4 mb-6 lg:mb-8">
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-display tracking-wider text-foreground">
                Rate This Show
              </h2>
              <div className="flex-1 h-px bg-gradient-to-r from-primary/50 to-transparent" />
            </div>
            <MediaRating mediaId={tvId} mediaType="tv" size="lg" />
          </section>

          {/* Reviews Section */}
          <section className="animate-fade-in pb-12" style={{ animationDelay: '0.4s' }}>
            <ReviewSection mediaId={tvId} mediaType="tv" />
          </section>
        </div>
      </div>

      <TrailerModal 
        open={trailerOpen} 
        onOpenChange={setTrailerOpen} 
        videoKey={trailerKey} 
        title={show.name} 
        contentId={tvId} 
        contentType="tv" 
        posterPath={show.poster_path} 
        backdropPath={show.backdrop_path} 
        duration={45}
        episodeIndex={selectedEpisodeIndex}
        isLocked={isLocked}
        onUnlock={unlock}
        productionCompanies={show.production_companies}
      />
      
      <ShareModal
        open={shareOpen}
        onOpenChange={setShareOpen}
        title={show.name}
        mediaType="tv"
        mediaId={tvId}
      />
    </div>
  );
};

export default TVShowDetail;
