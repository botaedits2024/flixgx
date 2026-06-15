import contentData from '@/config/contentConfig.json';

export interface MovieConfig {
  id: number;
  title: string;
  description: string;
  thumbnail: string;
  poster: string;
  quality: string;
  duration: string;
  rating: string;
  genre: string;
  releaseDate: string;
  director: string;
  cast: string;
  production: string;
  vidLink: string;
}

export interface SeriesConfig {
  id: number;
  title: string;
  description: string;
  thumbnail: string;
  poster: string;
  quality: string;
  duration: string;
  rating: string;
  genre: string;
  releaseDate: string;
  director: string;
  cast: string;
  production: string;
  season: string;
  seasonEpisodesVids: string[];
}

export interface LockerData {
  LockerIt: string;
  LockerKey: string;
  Lockervar: string;
  LockerSrcUrl: string;
  LockerDurationinSeconds: number;
}

export interface ContentConfig {
  Movies: MovieConfig[];
  Series: SeriesConfig[];
  HomeSliderIds: number[];
  TrendingNowIds: number[];
  RecommendedIds: number[];
  TopIds: number[];
  LatestIds: number[];
  MoviesUpdatedIds: number[];
  LockerData: LockerData;
}

const config: ContentConfig = contentData as ContentConfig;

// Get all movies
export const getMovies = (): MovieConfig[] => config.Movies;

// Get all series
export const getSeries = (): SeriesConfig[] => config.Series;

// Get movie by ID
export const getMovieById = (id: number): MovieConfig | undefined => {
  return config.Movies.find(m => m.id === id);
};

// Get series by ID
export const getSeriesById = (id: number): SeriesConfig | undefined => {
  return config.Series.find(s => s.id === id);
};

// Get content by ID (movie or series)
export const getContentById = (id: number): MovieConfig | SeriesConfig | undefined => {
  return getMovieById(id) || getSeriesById(id);
};

// Get video link for movie
export const getMovieVideoLink = (id: number): string | null => {
  const movie = getMovieById(id);
  return movie?.vidLink || null;
};

// Get episode video link for series
export const getSeriesEpisodeLink = (id: number, episodeIndex: number): string | null => {
  const series = getSeriesById(id);
  if (!series || !series.seasonEpisodesVids) return null;
  return series.seasonEpisodesVids[episodeIndex] || null;
};

// Get home slider IDs
export const getHomeSliderIds = (): number[] => config.HomeSliderIds;

// Get trending now IDs
export const getTrendingNowIds = (): number[] => config.TrendingNowIds;

// Get recommended IDs
export const getRecommendedIds = (): number[] => config.RecommendedIds;

// Get top IDs
export const getTopIds = (): number[] => config.TopIds;

// Get latest IDs
export const getLatestIds = (): number[] => config.LatestIds;

// Get movies updated IDs
export const getMoviesUpdatedIds = (): number[] => config.MoviesUpdatedIds;

// Get locker data
export const getLockerData = (): LockerData => config.LockerData;

// Check if content has custom video
export const hasCustomVideo = (id: number): boolean => {
  const movie = getMovieById(id);
  const series = getSeriesById(id);
  return !!(movie?.vidLink || series?.seasonEpisodesVids?.length);
};

// Get all content for slider (movies + series from HomeSliderIds)
export const getSliderContent = (): (MovieConfig | SeriesConfig)[] => {
  return config.HomeSliderIds
    .map(id => getContentById(id))
    .filter((item): item is MovieConfig | SeriesConfig => !!item);
};

// Get all trending content
export const getTrendingContent = (): (MovieConfig | SeriesConfig)[] => {
  return config.TrendingNowIds
    .map(id => getContentById(id))
    .filter((item): item is MovieConfig | SeriesConfig => !!item);
};

export default config;
