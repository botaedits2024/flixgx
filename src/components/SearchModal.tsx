import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Filter, ChevronDown, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { searchMulti, Movie, getImageUrl, getGenreNames, getGenreList, SearchFilters } from '@/lib/tmdb';
import { useDebounce } from '@/hooks/useDebounce';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';

interface SearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 50 }, (_, i) => currentYear - i);
const genres = getGenreList();
const ratingOptions = [
  { value: '0', label: 'Any Rating' },
  { value: '5', label: '5+ Stars' },
  { value: '6', label: '6+ Stars' },
  { value: '7', label: '7+ Stars' },
  { value: '8', label: '8+ Stars' },
  { value: '9', label: '9+ Stars' },
];

const SearchModal = ({ open, onOpenChange }: SearchModalProps) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [filters, setFilters] = useState<SearchFilters>({
    genre: undefined,
    year: undefined,
    minRating: undefined,
    mediaType: 'all',
  });
  
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  
  const debouncedQuery = useDebounce(query, 300);
  const debouncedFilters = useDebounce(filters, 300);

  const hasActiveFilters = filters.genre || filters.year || filters.minRating || filters.mediaType !== 'all';

  // Initial search
  useEffect(() => {
    const search = async () => {
      if (!debouncedQuery.trim() && !hasActiveFilters) {
        setResults([]);
        setPage(1);
        setTotalPages(0);
        return;
      }
      setIsLoading(true);
      setPage(1);
      try {
        const data = await searchMulti(debouncedQuery, debouncedFilters, 1);
        setResults(data.results);
        setTotalPages(data.totalPages);
      } catch (error) {
        console.error('Search failed:', error);
      } finally {
        setIsLoading(false);
      }
    };
    search();
  }, [debouncedQuery, debouncedFilters, hasActiveFilters]);

  // Load more results
  const loadMore = useCallback(async () => {
    if (isLoadingMore || page >= totalPages) return;
    
    setIsLoadingMore(true);
    try {
      const nextPage = page + 1;
      const data = await searchMulti(debouncedQuery, debouncedFilters, nextPage);
      setResults(prev => [...prev, ...data.results]);
      setPage(nextPage);
    } catch (error) {
      console.error('Load more failed:', error);
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, page, totalPages, debouncedQuery, debouncedFilters]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const loader = loaderRef.current;
    if (!loader) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoading && !isLoadingMore && page < totalPages) {
          loadMore();
        }
      },
      { threshold: 0.1, root: scrollContainerRef.current }
    );

    observer.observe(loader);
    return () => observer.disconnect();
  }, [loadMore, isLoading, isLoadingMore, page, totalPages]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setResults([]);
      setFilters({
        genre: undefined,
        year: undefined,
        minRating: undefined,
        mediaType: 'all',
      });
      setFiltersOpen(false);
      setPage(1);
      setTotalPages(0);
    }
  }, [open]);

  const handleResultClick = (item: Movie) => {
    const route = item.media_type === 'movie' ? `/movie/${item.id}` : `/tv/${item.id}`;
    navigate(route);
    onOpenChange(false);
  };

  const clearFilters = () => {
    setFilters({
      genre: undefined,
      year: undefined,
      minRating: undefined,
      mediaType: 'all',
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-card border-border p-0 gap-0">
        <VisuallyHidden>
          <DialogTitle>Search movies and TV shows</DialogTitle>
        </VisuallyHidden>
        
        {/* Search Input */}
        <div className="flex items-center gap-3 p-4 border-b border-border">
          <Search className="w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search movies & TV shows..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="border-0 bg-transparent text-foreground placeholder:text-muted-foreground focus-visible:ring-0 text-lg"
            autoFocus
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-muted-foreground hover:text-foreground">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Filters Section */}
        <Collapsible open={filtersOpen} onOpenChange={setFiltersOpen}>
          <div className="px-4 py-2 border-b border-border">
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-between text-muted-foreground hover:text-foreground"
              >
                <span className="flex items-center gap-2">
                  <Filter className="w-4 h-4" />
                  Filters
                  {hasActiveFilters && (
                    <span className="px-1.5 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">
                      Active
                    </span>
                  )}
                </span>
                <ChevronDown className={`w-4 h-4 transition-transform ${filtersOpen ? 'rotate-180' : ''}`} />
              </Button>
            </CollapsibleTrigger>
          </div>
          
          <CollapsibleContent>
            <div className="p-4 border-b border-border bg-muted/30 space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {/* Media Type Filter */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Type</label>
                  <Select
                    value={filters.mediaType || 'all'}
                    onValueChange={(value) => setFilters(prev => ({ 
                      ...prev, 
                      mediaType: value as SearchFilters['mediaType'] 
                    }))}
                  >
                    <SelectTrigger className="bg-background border-border">
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="movie">Movies</SelectItem>
                      <SelectItem value="tv">TV Shows</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Genre Filter */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Genre</label>
                  <Select
                    value={filters.genre ? String(filters.genre) : 'all'}
                    onValueChange={(value) => setFilters(prev => ({ 
                      ...prev, 
                      genre: value === 'all' ? undefined : Number(value) 
                    }))}
                  >
                    <SelectTrigger className="bg-background border-border">
                      <SelectValue placeholder="All Genres" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border max-h-60">
                      <SelectItem value="all">All Genres</SelectItem>
                      {genres.map((genre) => (
                        <SelectItem key={genre.id} value={String(genre.id)}>
                          {genre.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Year Filter */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Year</label>
                  <Select
                    value={filters.year ? String(filters.year) : 'all'}
                    onValueChange={(value) => setFilters(prev => ({ 
                      ...prev, 
                      year: value === 'all' ? undefined : Number(value) 
                    }))}
                  >
                    <SelectTrigger className="bg-background border-border">
                      <SelectValue placeholder="Any Year" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border max-h-60">
                      <SelectItem value="all">Any Year</SelectItem>
                      {years.map((year) => (
                        <SelectItem key={year} value={String(year)}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Rating Filter */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Min Rating</label>
                  <Select
                    value={filters.minRating ? String(filters.minRating) : '0'}
                    onValueChange={(value) => setFilters(prev => ({ 
                      ...prev, 
                      minRating: value === '0' ? undefined : Number(value) 
                    }))}
                  >
                    <SelectTrigger className="bg-background border-border">
                      <SelectValue placeholder="Any Rating" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      {ratingOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {hasActiveFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearFilters}
                  className="text-xs"
                >
                  Clear all filters
                </Button>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Results */}
        <div ref={scrollContainerRef} className="max-h-[50vh] overflow-y-auto">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
              Searching...
            </div>
          ) : results.length > 0 ? (
            <div className="p-2">
              {results.map((item, index) => (
                <div
                  key={`${item.media_type}-${item.id}-${index}`}
                  onClick={() => handleResultClick(item)}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-accent cursor-pointer transition-colors"
                >
                  <img
                    src={getImageUrl(item.poster_path)}
                    alt={item.title || item.name}
                    className="w-12 h-18 object-cover rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-foreground font-medium truncate">
                      {item.title || item.name}
                    </h3>
                    <div className="flex items-center gap-2 text-muted-foreground text-sm">
                      <span className="capitalize px-1.5 py-0.5 bg-secondary text-secondary-foreground rounded text-xs">
                        {item.media_type}
                      </span>
                      <span>
                        {item.release_date?.split('-')[0] || item.first_air_date?.split('-')[0]}
                      </span>
                      <span>★ {item.vote_average.toFixed(1)}</span>
                    </div>
                    <p className="text-muted-foreground/70 text-xs mt-1">
                      {getGenreNames(item.genre_ids).join(' • ')}
                    </p>
                  </div>
                </div>
              ))}
              
              {/* Infinite scroll loader */}
              <div ref={loaderRef} className="py-4 text-center">
                {isLoadingMore ? (
                  <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading more...
                  </div>
                ) : page < totalPages ? (
                  <span className="text-muted-foreground text-sm">Scroll for more</span>
                ) : results.length > 0 ? (
                  <span className="text-muted-foreground text-sm">No more results</span>
                ) : null}
              </div>
            </div>
          ) : (query || hasActiveFilters) && !isLoading ? (
            <div className="p-8 text-center text-muted-foreground">No results found</div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              Start typing or use filters to discover content...
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SearchModal;
