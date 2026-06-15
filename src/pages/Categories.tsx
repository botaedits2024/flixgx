import { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import SEO from '@/components/SEO';
import { Play, Star, Film, Tv } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SkeletonCard from '@/components/SkeletonCard';
import { getImageUrl, discoverContent, Movie } from '@/lib/tmdb';

const MOVIE_GENRES = [
  { id: 28, name: 'Action' },
  { id: 12, name: 'Adventure' },
  { id: 16, name: 'Animation' },
  { id: 35, name: 'Comedy' },
  { id: 80, name: 'Crime' },
  { id: 99, name: 'Documentary' },
  { id: 18, name: 'Drama' },
  { id: 10751, name: 'Family' },
  { id: 14, name: 'Fantasy' },
  { id: 36, name: 'History' },
  { id: 27, name: 'Horror' },
  { id: 10402, name: 'Music' },
  { id: 9648, name: 'Mystery' },
  { id: 10749, name: 'Romance' },
  { id: 878, name: 'Sci-Fi' },
  { id: 53, name: 'Thriller' },
  { id: 10752, name: 'War' },
  { id: 37, name: 'Western' },
];

const TV_GENRES = [
  { id: 10759, name: 'Action & Adventure' },
  { id: 16, name: 'Animation' },
  { id: 35, name: 'Comedy' },
  { id: 80, name: 'Crime' },
  { id: 99, name: 'Documentary' },
  { id: 18, name: 'Drama' },
  { id: 10751, name: 'Family' },
  { id: 10762, name: 'Kids' },
  { id: 9648, name: 'Mystery' },
  { id: 10763, name: 'News' },
  { id: 10764, name: 'Reality' },
  { id: 10765, name: 'Sci-Fi & Fantasy' },
  { id: 10766, name: 'Soap' },
  { id: 10767, name: 'Talk' },
  { id: 10768, name: 'War & Politics' },
  { id: 37, name: 'Western' },
];

const Categories = () => {
  const navigate = useNavigate();
  const [mediaType, setMediaType] = useState<'movie' | 'tv'>('movie');
  const [selectedGenre, setSelectedGenre] = useState<number>(28);
  const [page, setPage] = useState(1);
  const [allResults, setAllResults] = useState<Movie[]>([]);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const genres = mediaType === 'movie' ? MOVIE_GENRES : TV_GENRES;

  // Reset when genre or media type changes
  useEffect(() => {
    setPage(1);
    setAllResults([]);
  }, [selectedGenre, mediaType]);

  // Set default genre when media type changes
  useEffect(() => {
    if (mediaType === 'movie') {
      setSelectedGenre(28); // Action
    } else {
      setSelectedGenre(10759); // Action & Adventure
    }
  }, [mediaType]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['category', mediaType, selectedGenre, page],
    queryFn: () => discoverContent({ genre: selectedGenre, mediaType }, page),
  });

  // Accumulate results
  useEffect(() => {
    if (data?.results) {
      if (page === 1) {
        setAllResults(data.results);
      } else {
        setAllResults(prev => [...prev, ...data.results]);
      }
    }
  }, [data, page]);

  const loadMore = useCallback(() => {
    if (!isFetching && data && page < data.totalPages) {
      setPage(prev => prev + 1);
    }
  }, [isFetching, data, page]);

  // Infinite scroll observer
  useEffect(() => {
    if (observerRef.current) observerRef.current.disconnect();

    observerRef.current = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && !isFetching && data && page < data.totalPages) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }

    return () => observerRef.current?.disconnect();
  }, [loadMore, isFetching, data, page]);

  const selectedGenreName = genres.find((g) => g.id === selectedGenre)?.name || '';

  return (
    <main className="min-h-screen bg-background">
      <SEO
        title={`${selectedGenreName} ${mediaType === 'movie' ? 'Movies' : 'TV Shows'} - Browse by Genre`}
        description={`Discover the best ${selectedGenreName.toLowerCase()} ${mediaType === 'movie' ? 'movies' : 'TV shows'} on StreamFlix. Browse ${data?.totalResults?.toLocaleString() || 'thousands of'} titles in stunning 4K HDR quality.`}
        keywords={[selectedGenreName, mediaType, 'genre', 'streaming', 'watch online', 'browse', '4K', 'HDR']}
      />
      <Navbar />

      <div className="container mx-auto px-4 sm:px-6 pt-20 sm:pt-24 pb-12">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="opacity-0 animate-fade-in" style={{ animationDelay: '0.1s', animationFillMode: 'forwards' }}>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display tracking-wide text-foreground">
              Browse by Genre
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base mt-1">
              Discover {mediaType === 'movie' ? 'movies' : 'TV shows'} by category
            </p>
          </div>

          {/* Media Type Toggle */}
          <div className="flex items-center gap-2 p-1 rounded-xl bg-white/5 border border-white/10 w-fit opacity-0 animate-fade-in" style={{ animationDelay: '0.15s', animationFillMode: 'forwards' }}>
            <button
              onClick={() => setMediaType('movie')}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                mediaType === 'movie'
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-black shadow-lg shadow-amber-500/20'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              }`}
            >
              <Film className="w-4 h-4" />
              <span>Movies</span>
            </button>
            <button
              onClick={() => setMediaType('tv')}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                mediaType === 'tv'
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-black shadow-lg shadow-amber-500/20'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              }`}
            >
              <Tv className="w-4 h-4" />
              <span>TV Shows</span>
            </button>
          </div>
        </div>

        {/* Genre Chips */}
        <div className="flex flex-wrap gap-2 mb-6 sm:mb-8 opacity-0 animate-fade-in" style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}>
          {genres.map((genre, index) => (
            <Button
              key={genre.id}
              variant={selectedGenre === genre.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedGenre(genre.id)}
              className={`transition-all duration-300 ${
                selectedGenre === genre.id
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-black border-0 shadow-lg shadow-amber-500/20 hover:shadow-amber-500/40'
                  : 'border-white/10 bg-white/5 text-white/60 hover:text-white hover:bg-white/10 hover:border-white/20'
              }`}
              style={{ 
                animationDelay: `${0.02 * index}s`,
              }}
            >
              {genre.name}
            </Button>
          ))}
        </div>

        {/* Results Header */}
        <div className="mb-4 sm:mb-6 opacity-0 animate-fade-in" style={{ animationDelay: '0.3s', animationFillMode: 'forwards' }}>
          <h2 className="text-lg sm:text-xl font-display tracking-wide text-foreground flex items-center gap-3">
            {selectedGenreName} {mediaType === 'movie' ? 'Movies' : 'TV Shows'}
            {data?.totalResults && (
              <span className="text-sm font-normal text-muted-foreground">
                ({data.totalResults.toLocaleString()} results)
              </span>
            )}
          </h2>
        </div>

        {/* Results Grid */}
        {isLoading && page === 1 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
            {[...Array(18)].map((_, i) => (
              <SkeletonCard key={i} variant="poster" />
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
              {allResults.map((item, index) => (
                <div
                  key={`${item.id}-${index}`}
                  onClick={() => navigate(`/${mediaType}/${item.id}`)}
                  className="group cursor-pointer opacity-0 animate-fade-in"
                  style={{ animationDelay: `${0.03 * (index % 18)}s`, animationFillMode: 'forwards' }}
                >
                  <div className="relative aspect-[2/3] rounded-lg sm:rounded-xl overflow-hidden bg-white/5">
                    <img
                      src={getImageUrl(item.poster_path)}
                      alt={item.title || item.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Play overlay */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 flex items-center justify-center shadow-xl shadow-amber-500/30 transform scale-75 group-hover:scale-100 transition-transform duration-300">
                        <Play className="w-5 h-5 sm:w-6 sm:h-6 text-black fill-black ml-0.5" />
                      </div>
                    </div>

                    {/* Rating badge */}
                    <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-lg bg-black/70 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      <span className="text-white text-xs font-semibold">
                        {item.vote_average?.toFixed(1)}
                      </span>
                    </div>

                    {/* Border glow */}
                    <div className="absolute inset-0 rounded-lg sm:rounded-xl ring-2 ring-transparent group-hover:ring-amber-400/50 transition-all duration-300" />
                  </div>

                  <div className="mt-2 sm:mt-3">
                    <p className="text-sm font-medium text-foreground/90 truncate group-hover:text-amber-400 transition-colors duration-300">
                      {item.title || item.name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {(item.release_date || item.first_air_date)?.split('-')[0]}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Load More Trigger */}
            <div ref={loadMoreRef} className="h-20 flex items-center justify-center mt-8">
              {isFetching && page > 1 && (
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full border-2 border-amber-400/30 border-t-amber-400 animate-spin" />
                  <span className="text-white/50 text-sm">Loading more...</span>
                </div>
              )}
            </div>
          </>
        )}

        {/* No Results */}
        {!isLoading && allResults.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
              {mediaType === 'movie' ? (
                <Film className="w-8 h-8 text-white/30" />
              ) : (
                <Tv className="w-8 h-8 text-white/30" />
              )}
            </div>
            <p className="text-white/50 text-lg">No results found</p>
            <p className="text-white/30 text-sm mt-1">Try selecting a different genre</p>
          </div>
        )}
      </div>
    </main>
  );
};

export default Categories;
