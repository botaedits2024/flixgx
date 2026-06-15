const TMDB_API_KEY = '893e1103dea135f74d571b3ae1794603';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export const getImageUrl = (path: string | null, size: 'w500' | 'w780' | 'original' = 'w500') => {
  if (!path) return '/placeholder.svg';
  return `${IMAGE_BASE_URL}/${size}${path}`;
};

export const getBackdropUrl = (path: string | null) => {
  if (!path) return '/placeholder.svg';
  return `${IMAGE_BASE_URL}/original${path}`;
};

export interface Movie {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  release_date?: string;
  first_air_date?: string;
  genre_ids: number[];
  media_type?: string;
}

export interface Genre {
  id: number;
  name: string;
}

const genreMap: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
  10759: 'Action & Adventure',
  10762: 'Kids',
  10763: 'News',
  10764: 'Reality',
  10765: 'Sci-Fi & Fantasy',
  10766: 'Soap',
  10767: 'Talk',
  10768: 'War & Politics',
};

export const getGenreNames = (genreIds: number[]): string[] => {
  return genreIds.slice(0, 2).map(id => genreMap[id] || 'Unknown');
};

export const fetchTrending = async (): Promise<Movie[]> => {
  const response = await fetch(
    `${BASE_URL}/trending/all/week?api_key=${TMDB_API_KEY}`
  );
  const data = await response.json();
  return data.results;
};

export const fetchPopularMovies = async (): Promise<Movie[]> => {
  const response = await fetch(
    `${BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}`
  );
  const data = await response.json();
  return data.results;
};

export const fetchPopularTV = async (): Promise<Movie[]> => {
  const response = await fetch(
    `${BASE_URL}/tv/popular?api_key=${TMDB_API_KEY}`
  );
  const data = await response.json();
  return data.results;
};

export const fetchTopRated = async (): Promise<Movie[]> => {
  const response = await fetch(
    `${BASE_URL}/movie/top_rated?api_key=${TMDB_API_KEY}`
  );
  const data = await response.json();
  return data.results;
};

export const fetchNowPlayingMovies = async (): Promise<Movie[]> => {
  const response = await fetch(
    `${BASE_URL}/movie/now_playing?api_key=${TMDB_API_KEY}`
  );
  const data = await response.json();
  return data.results;
};

export const fetchUpcomingMovies = async (): Promise<Movie[]> => {
  const response = await fetch(
    `${BASE_URL}/movie/upcoming?api_key=${TMDB_API_KEY}`
  );
  const data = await response.json();
  return data.results;
};

export const fetchTopRatedTV = async (): Promise<Movie[]> => {
  const response = await fetch(
    `${BASE_URL}/tv/top_rated?api_key=${TMDB_API_KEY}`
  );
  const data = await response.json();
  return data.results;
};

export const fetchAiringTodayTV = async (): Promise<Movie[]> => {
  const response = await fetch(
    `${BASE_URL}/tv/airing_today?api_key=${TMDB_API_KEY}`
  );
  const data = await response.json();
  return data.results;
};

export interface SearchFilters {
  genre?: number;
  year?: number;
  minRating?: number;
  mediaType?: 'movie' | 'tv' | 'all';
}

export interface SearchResult {
  results: Movie[];
  page: number;
  totalPages: number;
  totalResults: number;
}

export const searchMulti = async (query: string, filters?: SearchFilters, page: number = 1): Promise<SearchResult> => {
  // If we have filters but no query, use discover endpoint
  if (filters && (filters.genre || filters.year || filters.minRating) && !query.trim()) {
    return discoverContent(filters, page);
  }
  
  if (!query.trim()) return { results: [], page: 1, totalPages: 0, totalResults: 0 };
  
  const response = await fetch(
    `${BASE_URL}/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&page=${page}`
  );
  const data = await response.json();
  let results = data.results.filter((item: Movie) => 
    item.media_type === 'movie' || item.media_type === 'tv'
  );
  
  // Apply client-side filters to search results
  if (filters) {
    if (filters.mediaType && filters.mediaType !== 'all') {
      results = results.filter((item: Movie) => item.media_type === filters.mediaType);
    }
    if (filters.genre) {
      results = results.filter((item: Movie) => item.genre_ids.includes(filters.genre!));
    }
    if (filters.year) {
      results = results.filter((item: Movie) => {
        const date = item.release_date || item.first_air_date;
        return date && date.startsWith(String(filters.year));
      });
    }
    if (filters.minRating) {
      results = results.filter((item: Movie) => item.vote_average >= filters.minRating!);
    }
  }
  
  return {
    results,
    page: data.page,
    totalPages: data.total_pages,
    totalResults: data.total_results
  };
};

export const discoverContent = async (filters: SearchFilters, page: number = 1): Promise<SearchResult> => {
  const mediaType = filters.mediaType === 'tv' ? 'tv' : 'movie';
  const params = new URLSearchParams({
    api_key: TMDB_API_KEY,
    sort_by: 'popularity.desc',
    page: String(page),
  });
  
  if (filters.genre) params.append('with_genres', String(filters.genre));
  if (filters.minRating) params.append('vote_average.gte', String(filters.minRating));
  
  if (filters.year) {
    if (mediaType === 'movie') {
      params.append('primary_release_year', String(filters.year));
    } else {
      params.append('first_air_date_year', String(filters.year));
    }
  }
  
  const response = await fetch(`${BASE_URL}/discover/${mediaType}?${params}`);
  const data = await response.json();
  
  return {
    results: data.results.map((item: Movie) => ({
      ...item,
      media_type: mediaType
    })),
    page: data.page,
    totalPages: data.total_pages,
    totalResults: data.total_results
  };
};

export const getGenreList = (): { id: number; name: string }[] => {
  return Object.entries(genreMap).map(([id, name]) => ({
    id: Number(id),
    name
  }));
};

export interface TVShowDetails {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  first_air_date: string;
  last_air_date?: string;
  genres: { id: number; name: string }[];
  number_of_seasons: number;
  number_of_episodes: number;
  created_by: { id: number; name: string }[];
  popularity: number;
  status: string;
  production_companies?: { id: number; name: string }[];
}

export interface Episode {
  id: number;
  name: string;
  overview: string;
  still_path: string | null;
  episode_number: number;
  season_number: number;
  air_date: string;
  runtime: number;
}

export interface Season {
  id: number;
  name: string;
  episode_count: number;
  season_number: number;
  episodes?: Episode[];
}

export interface Cast {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export const fetchTVShowDetails = async (id: number): Promise<TVShowDetails> => {
  const response = await fetch(
    `${BASE_URL}/tv/${id}?api_key=${TMDB_API_KEY}`
  );
  return response.json();
};

export const fetchTVShowCredits = async (id: number): Promise<{ cast: Cast[] }> => {
  const response = await fetch(
    `${BASE_URL}/tv/${id}/credits?api_key=${TMDB_API_KEY}`
  );
  return response.json();
};

export const fetchSeasonEpisodes = async (tvId: number, seasonNumber: number): Promise<Season> => {
  const response = await fetch(
    `${BASE_URL}/tv/${tvId}/season/${seasonNumber}?api_key=${TMDB_API_KEY}`
  );
  return response.json();
};

export const getStillUrl = (path: string | null) => {
  if (!path) return '/placeholder.svg';
  return `${IMAGE_BASE_URL}/w500${path}`;
};

export const getLogoUrl = (path: string | null): string => {
  if (!path) return '';
  return `${IMAGE_BASE_URL}/w500${path}`;
};

export interface Logo {
  aspect_ratio: number;
  file_path: string;
  iso_639_1: string | null;
}

export const fetchMovieLogo = async (movieId: number): Promise<string | null> => {
  try {
    const response = await fetch(
      `${BASE_URL}/movie/${movieId}/images?api_key=${TMDB_API_KEY}`
    );
    const data = await response.json();
    const englishLogo = data.logos?.find((logo: Logo) => logo.iso_639_1 === 'en');
    const anyLogo = data.logos?.[0];
    return englishLogo?.file_path || anyLogo?.file_path || null;
  } catch (error) {
    console.error('Error fetching movie logo:', error);
    return null;
  }
};

export const fetchTVShowLogo = async (tvId: number): Promise<string | null> => {
  try {
    const response = await fetch(
      `${BASE_URL}/tv/${tvId}/images?api_key=${TMDB_API_KEY}`
    );
    const data = await response.json();
    const englishLogo = data.logos?.find((logo: Logo) => logo.iso_639_1 === 'en');
    const anyLogo = data.logos?.[0];
    return englishLogo?.file_path || anyLogo?.file_path || null;
  } catch (error) {
    console.error('Error fetching TV show logo:', error);
    return null;
  }
};

export interface MovieDetails {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  release_date: string;
  genres: { id: number; name: string }[];
  runtime: number;
  popularity: number;
  status: string;
  tagline: string;
  budget: number;
  revenue: number;
  production_companies: { id: number; name: string }[];
}

export const fetchMovieDetails = async (id: number): Promise<MovieDetails> => {
  const response = await fetch(
    `${BASE_URL}/movie/${id}?api_key=${TMDB_API_KEY}`
  );
  return response.json();
};

export const fetchMovieCredits = async (id: number): Promise<{ cast: Cast[], crew: { id: number; name: string; job: string }[] }> => {
  const response = await fetch(
    `${BASE_URL}/movie/${id}/credits?api_key=${TMDB_API_KEY}`
  );
  return response.json();
};

export const fetchSimilarMovies = async (id: number): Promise<Movie[]> => {
  const response = await fetch(
    `${BASE_URL}/movie/${id}/similar?api_key=${TMDB_API_KEY}`
  );
  const data = await response.json();
  return data.results;
};

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
}

export const fetchMovieVideos = async (movieId: number): Promise<Video[]> => {
  const response = await fetch(
    `${BASE_URL}/movie/${movieId}/videos?api_key=${TMDB_API_KEY}`
  );
  const data = await response.json();
  return data.results || [];
};

export const fetchTVShowVideos = async (tvId: number): Promise<Video[]> => {
  const response = await fetch(
    `${BASE_URL}/tv/${tvId}/videos?api_key=${TMDB_API_KEY}`
  );
  const data = await response.json();
  return data.results || [];
};

export const getTrailerKey = (videos: Video[]): string | null => {
  const trailer = videos.find(
    (v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser')
  );
  return trailer?.key || videos.find((v) => v.site === 'YouTube')?.key || null;
};

// Fetch movie details by ID and convert to Movie format
export const fetchMovieById = async (id: number): Promise<Movie | null> => {
  try {
    const response = await fetch(
      `${BASE_URL}/movie/${id}?api_key=${TMDB_API_KEY}`
    );
    if (!response.ok) return null;
    const data = await response.json();
    return {
      id: data.id,
      title: data.title,
      overview: data.overview,
      poster_path: data.poster_path,
      backdrop_path: data.backdrop_path,
      vote_average: data.vote_average,
      release_date: data.release_date,
      genre_ids: data.genres?.map((g: Genre) => g.id) || [],
      media_type: 'movie'
    };
  } catch {
    return null;
  }
};

// Fetch TV show details by ID and convert to Movie format
export const fetchTVById = async (id: number): Promise<Movie | null> => {
  try {
    const response = await fetch(
      `${BASE_URL}/tv/${id}?api_key=${TMDB_API_KEY}`
    );
    if (!response.ok) return null;
    const data = await response.json();
    return {
      id: data.id,
      name: data.name,
      overview: data.overview,
      poster_path: data.poster_path,
      backdrop_path: data.backdrop_path,
      vote_average: data.vote_average,
      first_air_date: data.first_air_date,
      genre_ids: data.genres?.map((g: Genre) => g.id) || [],
      media_type: 'tv'
    };
  } catch {
    return null;
  }
};

// Fetch multiple items by IDs (tries movie first, then TV)
export const fetchContentByIds = async (ids: number[]): Promise<Movie[]> => {
  const results = await Promise.all(
    ids.map(async (id) => {
      const movie = await fetchMovieById(id);
      if (movie) return movie;
      const tv = await fetchTVById(id);
      return tv;
    })
  );
  return results.filter((item): item is Movie => item !== null);
};
