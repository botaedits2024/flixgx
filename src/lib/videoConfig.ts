import videoConfigData from '@/config/videoConfig.json';
import { getMovieById, getSeriesById, getSeriesEpisodeLink } from '@/lib/contentConfig';

interface VideoEntry {
  url: string;
  title?: string;
}

interface VideoConfig {
  movies: Record<string, VideoEntry>;
  tv: Record<string, VideoEntry>;
}

const videoConfig: VideoConfig = videoConfigData as VideoConfig;

/**
 * Map of production company names (lowercased keywords) to their intro video URLs
 */
const companyVideoMap: Record<string, string> = {
  'netflix': 'https://popcima.com/images/netflix.mp4',
  'disney': 'https://popcima.com/images/disney.mp4',
  'walt disney': 'https://popcima.com/images/disney.mp4',
  'disney channel': 'https://popcima.com/images/disney.mp4',
  'marvel': 'https://popcima.com/images/marvel.mp4',
  'marvel studios': 'https://popcima.com/images/marvel.mp4',
  'warner': 'https://popcima.com/images/warner.mp4',
  'warner bros': 'https://popcima.com/images/warner.mp4',
  'hbo': 'https://popcima.com/images/warner.mp4',
  'paramount': 'https://popcima.com/images/paramount.mp4',
  'paramount pictures': 'https://popcima.com/images/paramount.mp4',
  'amazon': 'https://popcima.com/images/primevideo.mp4',
  'amazon studios': 'https://popcima.com/images/primevideo.mp4',
  'prime video': 'https://popcima.com/images/primevideo.mp4',
  'prime': 'https://popcima.com/images/prime.mp4',
  'sony': 'https://popcima.com/images/sony.mp4',
  'sony pictures': 'https://popcima.com/images/sony.mp4',
  'columbia pictures': 'https://popcima.com/images/sony.mp4',
  'universal': 'https://popcima.com/images/universal.mp4',
  'universal pictures': 'https://popcima.com/images/universal.mp4',
  'dreamworks': 'https://popcima.com/images/universal.mp4',
  'hulu': 'https://popcima.com/images/hulu.mp4',
  'tubi': 'https://popcima.com/images/tubi.mp4',
  'aniplex': 'https://popcima.com/images/aniplexnew.mp4',
  'ufotable': 'https://popcima.com/images/aniplexnew.mp4',
  'lionsgate': 'https://popcima.com/images/paramount.mp4',
  'dc studios': 'https://popcima.com/images/warner.mp4',
  '20th century studios': 'https://popcima.com/images/disney.mp4',
  '20th century fox': 'https://popcima.com/images/disney.mp4',
  'blumhouse': 'https://popcima.com/images/universal.mp4',
  'blumhouse productions': 'https://popcima.com/images/universal.mp4',
  'lakeshore entertainment': 'https://popcima.com/images/universal.mp4',
  'science saru': 'https://popcima.com/images/aniplexnew.mp4',
};

// Default fallback video when no company match is found
const DEFAULT_COMPANY_VIDEO = 'https://popcima.com/images/availablesoon.mp4';

/**
 * Get company intro video URL based on production company names
 */
export const getCompanyVideoUrl = (productionCompanies?: { id: number; name: string }[]): string => {
  if (!productionCompanies || productionCompanies.length === 0) return DEFAULT_COMPANY_VIDEO;
  
  for (const company of productionCompanies) {
    const name = company.name.toLowerCase();
    // Exact match first
    if (companyVideoMap[name]) return companyVideoMap[name];
    // Partial match
    for (const [key, url] of Object.entries(companyVideoMap)) {
      if (name.includes(key) || key.includes(name)) return url;
    }
  }
  
  return DEFAULT_COMPANY_VIDEO;
};

/**
 * Get custom MP4 URL for a movie or TV show by ID
 * Checks both videoConfig.json and contentConfig.json
 */
export const getCustomVideoUrl = (id: number, type: 'movie' | 'tv', episodeIndex?: number): string | null => {
  const idStr = id.toString();
  
  if (type === 'movie' && videoConfig.movies[idStr]) {
    return videoConfig.movies[idStr].url;
  }
  
  if (type === 'tv' && videoConfig.tv[idStr]) {
    return videoConfig.tv[idStr].url;
  }
  
  if (type === 'movie') {
    const movie = getMovieById(id);
    if (movie?.vidLink) {
      return movie.vidLink;
    }
  }
  
  if (type === 'tv') {
    const series = getSeriesById(id);
    if (series?.seasonEpisodesVids?.length) {
      return getSeriesEpisodeLink(id, episodeIndex ?? 0);
    }
  }
  
  return null;
};

/**
 * Check if a custom video exists for the given ID and type
 */
export const hasCustomVideo = (id: number, type: 'movie' | 'tv'): boolean => {
  return getCustomVideoUrl(id, type) !== null;
};

/**
 * Get episode video URL for a series
 */
export const getEpisodeVideoUrl = (seriesId: number, episodeIndex: number): string | null => {
  return getSeriesEpisodeLink(seriesId, episodeIndex);
};

export default videoConfig;
