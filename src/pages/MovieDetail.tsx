import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Play, ArrowLeft, Clock, Star, Calendar, Users, Share2, Info, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import SEO, { generateMovieSchema, generateBreadcrumbSchema } from '@/components/SEO';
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
import { getMovieById } from '@/lib/contentConfig';
import { toast } from 'sonner';
import { 
  fetchMovieDetails, 
  fetchMovieCredits, 
  fetchSimilarMovies,
  fetchMovieLogo,
  fetchMovieVideos,
  getTrailerKey,
  getBackdropUrl,
  getImageUrl,
  getLogoUrl
} from '@/lib/tmdb';

const MovieDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const movieId = parseInt(id || '0');
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const { isLocked, unlock } = useContentLocker();
  const { transform: parallaxTransform } = useParallax(0.3);
  
  const hasVideo = true; // All movies now use company video or custom video

  const { data: movie, isLoading: movieLoading } = useQuery({
    queryKey: ['movie', movieId],
    queryFn: () => fetchMovieDetails(movieId),
    enabled: !!movieId,
  });

  const { data: credits } = useQuery({
    queryKey: ['movie-credits', movieId],
    queryFn: () => fetchMovieCredits(movieId),
    enabled: !!movieId,
  });

  const { data: similar } = useQuery({
    queryKey: ['similar-movies', movieId],
    queryFn: () => fetchSimilarMovies(movieId),
    enabled: !!movieId,
  });

  const { data: logoPath } = useQuery({
    queryKey: ['movie-logo', movieId],
    queryFn: () => fetchMovieLogo(movieId),
    enabled: !!movieId,
  });

  const { data: videos } = useQuery({
    queryKey: ['movie-videos', movieId],
    queryFn: () => fetchMovieVideos(movieId),
    enabled: !!movieId,
  });

  if (movieLoading || !movie) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          <span className="text-muted-foreground text-sm font-medium">Loading...</span>
        </div>
      </div>
    );
  }

  const year = movie.release_date?.split('-')[0] || '';
  const genres = movie.genres?.map(g => g.name).slice(0, 3) || [];
  const rating = movie.vote_average?.toFixed(1) || '0.0';
  const ratingPercent = Math.round((movie.vote_average || 0) * 10);
  const director = credits?.crew?.find(c => c.job === 'Director')?.name || 'Unknown';
  const stars = credits?.cast?.slice(0, 3).map(c => c.name).join(', ') || '';
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : '';
  const inWatchlist = isInWatchlist(movieId, 'movie');

  const trailerKey = videos ? getTrailerKey(videos) : null;
  const trailerUrl = trailerKey ? `https://www.youtube.com/embed/${trailerKey}` : undefined;

  const handlePlayClick = () => {
    if (hasVideo || trailerKey) {
      setTrailerOpen(true);
    } else {
      toast.error('No video available for this movie');
    }
  };

  const handleWatchlistClick = () => {
    const added = toggleWatchlist({
      id: movieId,
      type: 'movie',
      title: movie.title,
      poster_path: movie.poster_path,
    });
    if (added) {
      toast.success('Added to watchlist');
    } else {
      toast.info('Removed from watchlist');
    }
  };

  const movieSchema = generateMovieSchema({
    id: movie.id,
    title: movie.title,
    description: movie.overview || '',
    image: getBackdropUrl(movie.backdrop_path),
    posterImage: getImageUrl(movie.poster_path),
    releaseDate: movie.release_date,
    rating: movie.vote_average,
    ratingCount: movie.vote_count,
    director,
    actors: credits?.cast?.slice(0, 8).map(c => c.name),
    duration: movie.runtime ? `PT${movie.runtime}M` : undefined,
    genre: genres,
    trailerUrl,
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: typeof window !== 'undefined' ? window.location.origin : '' },
    { name: 'Movies', url: `${typeof window !== 'undefined' ? window.location.origin : ''}/categories` },
    { name: movie.title, url: typeof window !== 'undefined' ? window.location.href : '' },
  ]);

  return (
    <main className="min-h-screen bg-background" itemScope itemType="https://schema.org/Movie">
      <SEO
        title={`${movie.title} (${year}) - Watch Now`}
        description={movie.overview?.slice(0, 155) || `Watch ${movie.title} on StreamFlix. ${genres.join(', ')}. Rated ${rating}/10.`}
        image={getBackdropUrl(movie.backdrop_path)}
        type="video.movie"
        keywords={[movie.title, ...genres, 'movie', 'watch online', 'streaming', year, director]}
        structuredData={[movieSchema, breadcrumbSchema]}
      />
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative w-full min-h-[100svh] lg:h-screen overflow-hidden">
        {/* Background Image with Parallax — full viewport */}
        <div 
          className="absolute inset-0 w-full h-full bg-cover bg-center scale-105"
          style={{ 
            backgroundImage: `url(${getBackdropUrl(movie.backdrop_path)})`,
            transform: parallaxTransform,
          }}
        />
        
        {/* Background Trailer Autoplay — full viewport on desktop */}
        <BackgroundTrailer trailerKey={trailerKey} onOpenTrailer={() => setTrailerOpen(true)} />
        
        {/* Premium Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/95 to-background/40 lg:via-background/70 lg:to-background/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-background/20" />
        
        {/* Noise texture overlay */}
        <div className="absolute inset-0 opacity-[0.015] bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMzAwIj48ZmlsdGVyIGlkPSJhIiB4PSIwIiB5PSIwIj48ZmVUdXJidWxlbmNlIGJhc2VGcmVxdWVuY3k9Ii43NSIgc3RpdGNoVGlsZXM9InN0aXRjaCIgdHlwZT0iZnJhY3RhbE5vaXNlIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPjwvZmlsdGVyPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbHRlcj0idXJsKCNhKSIvPjwvc3ZnPg==')]" />

        {/* Content Container */}
        <div className="relative min-h-[100svh] lg:min-h-screen flex flex-col">
          {/* Back Button - Fixed at top */}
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
                  MOVIE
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
                    alt={movie.title}
                    className="max-w-[280px] sm:max-w-md lg:max-w-2xl h-auto max-h-20 sm:max-h-28 lg:max-h-32 object-contain drop-shadow-2xl lg:mx-auto"
                  />
                ) : (
                  <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-display font-bold text-foreground leading-[1.1] tracking-tight">
                    {movie.title}
                  </h1>
                )}
              </div>

              {/* Tagline */}
              {movie.tagline && (
                <p className="text-foreground/50 italic text-sm sm:text-base lg:text-lg mb-4 sm:mb-5 animate-fade-in" style={{ animationDelay: '0.3s' }}>
                  "{movie.tagline}"
                </p>
              )}

              {/* Meta Info Row */}
              <div className="flex items-center gap-2 sm:gap-3 text-foreground/60 text-xs sm:text-sm flex-wrap justify-start lg:justify-center mb-4 sm:mb-5 animate-fade-in" style={{ animationDelay: '0.35s' }}>
                <span className="text-foreground font-semibold">{year}</span>
                <span className="w-1 h-1 rounded-full bg-foreground/30" />
                {runtime && (
                  <>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {runtime}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-foreground/30" />
                  </>
                )}
                {genres.slice(0, 3).map((genre, i) => (
                  <React.Fragment key={i}>
                    <span className="text-foreground/70">{genre}</span>
                    {i < Math.min(genres.length, 3) - 1 && <span className="w-1 h-1 rounded-full bg-foreground/30" />}
                  </React.Fragment>
                ))}
              </div>

              {/* Ratings Row */}
              <div className="flex items-center gap-3 justify-start lg:justify-center mb-4 sm:mb-5 animate-fade-in" style={{ animationDelay: '0.4s' }}>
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
              <p className="text-foreground/70 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl lg:mx-auto line-clamp-3 sm:line-clamp-none mb-6 sm:mb-8 animate-fade-in" style={{ animationDelay: '0.45s' }}>
                {movie.overview}
              </p>

              {/* CTA Buttons */}
              <div className="flex items-center gap-3 sm:gap-4 justify-start lg:justify-center mb-6 sm:mb-8 animate-fade-in" style={{ animationDelay: '0.5s' }}>
                <Button 
                  onClick={handlePlayClick}
                  size="lg"
                  className="relative bg-gradient-to-r from-primary to-yellow-500 hover:from-primary/90 hover:to-yellow-500/90 text-primary-foreground px-6 sm:px-10 py-6 sm:py-7 text-sm sm:text-base font-bold rounded-xl gap-2 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-primary/25"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>Play Now</span>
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
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 justify-start lg:justify-center text-sm animate-fade-in" style={{ animationDelay: '0.55s' }}>
                {director && (
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-primary" />
                    <span className="text-foreground/50">Director:</span>
                    <span className="text-foreground font-medium">{director}</span>
                  </div>
                )}
                
                {stars && (
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-foreground/50" />
                    <span className="text-foreground/50">Starring:</span>
                    <span className="text-foreground font-medium">{stars}</span>
                  </div>
                )}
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

          {/* Similar Movies Section */}
          {similar && similar.length > 0 && (
            <section className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
              <div className="flex items-center gap-4 mb-6 lg:mb-8">
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-display tracking-wider text-foreground">
                  More Like This
                </h2>
                <div className="flex-1 h-px bg-gradient-to-r from-primary/50 to-transparent" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-5">
                {similar.slice(0, 12).map((item, index) => (
                  <div 
                    key={item.id}
                    className="group cursor-pointer animate-fade-in"
                    onClick={() => navigate(`/movie/${item.id}`)}
                    style={{ animationDelay: `${0.05 * index}s` }}
                  >
                    <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-foreground/5">
                      <img
                        src={getImageUrl(item.poster_path)}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      
                      {/* Play Button */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-primary to-yellow-500 flex items-center justify-center shadow-xl shadow-primary/30 transform scale-75 group-hover:scale-100 transition-transform duration-300">
                          <Play className="w-5 h-5 text-primary-foreground fill-current ml-0.5" />
                        </div>
                      </div>

                      {/* Rating Badge */}
                      <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-lg bg-black/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300">
                        <Star className="w-3 h-3 text-primary fill-primary" />
                        <span className="text-foreground text-xs font-semibold">{item.vote_average?.toFixed(1)}</span>
                      </div>

                      {/* Border Glow */}
                      <div className="absolute inset-0 rounded-xl ring-2 ring-transparent group-hover:ring-primary/50 transition-all duration-300" />
                    </div>
                    <h3 className="mt-3 text-foreground font-medium text-sm truncate group-hover:text-primary transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-muted-foreground text-xs mt-0.5">
                      {item.release_date?.split('-')[0]}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Rating Section */}
          <section className="opacity-0 animate-fade-in" style={{ animationDelay: '0.3s', animationFillMode: 'forwards' }}>
            <div className="flex items-center gap-4 mb-6 lg:mb-8">
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-display tracking-wider text-foreground">
                Rate This Movie
              </h2>
              <div className="flex-1 h-px bg-gradient-to-r from-primary/50 to-transparent" />
            </div>
            <MediaRating mediaId={movieId} mediaType="movie" size="lg" />
          </section>

          {/* Reviews Section */}
          <section className="opacity-0 animate-fade-in pb-12" style={{ animationDelay: '0.4s', animationFillMode: 'forwards' }}>
            <ReviewSection mediaId={movieId} mediaType="movie" />
          </section>
        </div>
      </div>

      <TrailerModal 
        open={trailerOpen} 
        onOpenChange={setTrailerOpen} 
        videoKey={trailerKey} 
        title={movie.title}
        contentId={movieId}
        contentType="movie"
        posterPath={movie.poster_path}
        backdropPath={movie.backdrop_path}
        duration={movie.runtime}
        isLocked={isLocked}
        onUnlock={unlock}
        productionCompanies={movie.production_companies}
      />
      
      <ShareModal
        open={shareOpen}
        onOpenChange={setShareOpen}
        title={movie.title}
        mediaType="movie"
        mediaId={movieId}
      />
    </main>
  );
};

export default MovieDetail;
