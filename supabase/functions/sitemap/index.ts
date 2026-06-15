import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const TMDB_API_KEY = '893e1103dea135f74d571b3ae1794603';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w780';
const SITE_URL = Deno.env.get('SITE_URL') || 'https://flixgx.com';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface MediaItem {
  id: number;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  popularity: number;
  poster_path?: string | null;
  backdrop_path?: string | null;
  overview?: string;
  vote_average?: number;
  media_type?: string;
}

async function fetchTrendingMovies(): Promise<MediaItem[]> {
  const results: MediaItem[] = [];
  for (let page = 1; page <= 3; page++) {
    const response = await fetch(`${TMDB_BASE_URL}/trending/movie/week?api_key=${TMDB_API_KEY}&page=${page}`);
    const data = await response.json();
    results.push(...(data.results || []));
  }
  return results;
}

async function fetchTrendingTV(): Promise<MediaItem[]> {
  const results: MediaItem[] = [];
  for (let page = 1; page <= 3; page++) {
    const response = await fetch(`${TMDB_BASE_URL}/trending/tv/week?api_key=${TMDB_API_KEY}&page=${page}`);
    const data = await response.json();
    results.push(...(data.results || []));
  }
  return results;
}

async function fetchPopularMovies(): Promise<MediaItem[]> {
  const results: MediaItem[] = [];
  for (let page = 1; page <= 2; page++) {
    const response = await fetch(`${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&page=${page}`);
    const data = await response.json();
    results.push(...(data.results || []));
  }
  return results;
}

async function fetchPopularTV(): Promise<MediaItem[]> {
  const results: MediaItem[] = [];
  for (let page = 1; page <= 2; page++) {
    const response = await fetch(`${TMDB_BASE_URL}/tv/popular?api_key=${TMDB_API_KEY}&page=${page}`);
    const data = await response.json();
    results.push(...(data.results || []));
  }
  return results;
}

async function fetchTopRatedMovies(): Promise<MediaItem[]> {
  const response = await fetch(`${TMDB_BASE_URL}/movie/top_rated?api_key=${TMDB_API_KEY}`);
  const data = await response.json();
  return data.results || [];
}

async function fetchTopRatedTV(): Promise<MediaItem[]> {
  const response = await fetch(`${TMDB_BASE_URL}/tv/top_rated?api_key=${TMDB_API_KEY}`);
  const data = await response.json();
  return data.results || [];
}

function getPriority(popularity: number, isTrending: boolean): string {
  if (isTrending && popularity > 100) return '0.9';
  if (popularity > 50) return '0.8';
  if (popularity > 20) return '0.7';
  return '0.6';
}

function getChangeFreq(date: string | undefined): string {
  if (!date) return 'weekly';
  const releaseDate = new Date(date);
  const now = new Date();
  const daysDiff = (now.getTime() - releaseDate.getTime()) / (1000 * 60 * 60 * 24);
  if (daysDiff < 30) return 'daily';
  if (daysDiff < 180) return 'weekly';
  return 'monthly';
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function generateMovieSitemap(
  movies: MediaItem[],
  trendingMovieIds: Set<number>
): string {
  const today = new Date().toISOString().split('T')[0];
  const unique = new Map<number, MediaItem>();
  for (const movie of movies) {
    if (!unique.has(movie.id)) unique.set(movie.id, movie);
  }

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
`;

  for (const [id, movie] of unique) {
    const isTrending = trendingMovieIds.has(id);
    const priority = getPriority(movie.popularity, isTrending);
    const changefreq = getChangeFreq(movie.release_date);
    const lastmod = movie.release_date || today;
    const title = escapeXml(movie.title || 'Movie');
    const description = escapeXml((movie.overview || '').slice(0, 150));
    const imagePath = movie.backdrop_path || movie.poster_path;

    xml += `  <url>
    <loc>${SITE_URL}/movie/${id}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
`;

    if (imagePath) {
      const imageUrl = `${TMDB_IMAGE_BASE}${imagePath}`;
      xml += `    <image:image>
      <image:loc>${imageUrl}</image:loc>
      <image:title>${title}</image:title>
      ${description ? `<image:caption>${description}</image:caption>` : ''}
    </image:image>
`;
    }

    if (movie.vote_average && movie.vote_average > 0 && imagePath) {
      xml += `    <video:video>
      <video:thumbnail_loc>${TMDB_IMAGE_BASE}${movie.poster_path || movie.backdrop_path}</video:thumbnail_loc>
      <video:title>${title}</video:title>
      <video:description>${description}</video:description>
      <video:rating>${movie.vote_average.toFixed(1)}</video:rating>
      <video:family_friendly>yes</video:family_friendly>
    </video:video>
`;
    }

    xml += `  </url>\n`;
  }

  xml += `</urlset>`;
  return xml;
}

function generateTVSitemap(
  shows: MediaItem[],
  trendingTVIds: Set<number>
): string {
  const today = new Date().toISOString().split('T')[0];
  const unique = new Map<number, MediaItem>();
  for (const show of shows) {
    if (!unique.has(show.id)) unique.set(show.id, show);
  }

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
`;

  for (const [id, show] of unique) {
    const isTrending = trendingTVIds.has(id);
    const priority = getPriority(show.popularity, isTrending);
    const changefreq = getChangeFreq(show.first_air_date);
    const lastmod = show.first_air_date || today;
    const title = escapeXml(show.name || 'TV Show');
    const description = escapeXml((show.overview || '').slice(0, 150));
    const imagePath = show.backdrop_path || show.poster_path;

    xml += `  <url>
    <loc>${SITE_URL}/tv/${id}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
`;

    if (imagePath) {
      const imageUrl = `${TMDB_IMAGE_BASE}${imagePath}`;
      xml += `    <image:image>
      <image:loc>${imageUrl}</image:loc>
      <image:title>${title}</image:title>
      ${description ? `<image:caption>${description}</image:caption>` : ''}
    </image:image>
`;
    }

    if (show.vote_average && show.vote_average > 0 && imagePath) {
      xml += `    <video:video>
      <video:thumbnail_loc>${TMDB_IMAGE_BASE}${show.poster_path || show.backdrop_path}</video:thumbnail_loc>
      <video:title>${title}</video:title>
      <video:description>${description}</video:description>
      <video:rating>${show.vote_average.toFixed(1)}</video:rating>
      <video:family_friendly>yes</video:family_friendly>
    </video:video>
`;
    }

    xml += `  </url>\n`;
  }

  xml += `</urlset>`;
  return xml;
}

function generateStaticSitemap(): string {
  const today = new Date().toISOString().split('T')[0];
  const staticPages = [
    { url: '', priority: '1.0', changefreq: 'daily' },
    { url: '/categories', priority: '0.9', changefreq: 'daily' },
    { url: '/premium', priority: '0.8', changefreq: 'weekly' },
    { url: '/about', priority: '0.7', changefreq: 'monthly' },
  ];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
`;
  for (const page of staticPages) {
    xml += `  <url>
    <loc>${SITE_URL}${page.url}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>
`;
  }
  xml += `</urlset>`;
  return xml;
}

function generateSitemapIndex(): string {
  const now = new Date().toISOString();
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${SITE_URL}/functions/v1/sitemap?type=static</loc>
    <lastmod>${now}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${SITE_URL}/functions/v1/sitemap?type=movies</loc>
    <lastmod>${now}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${SITE_URL}/functions/v1/sitemap?type=tv</loc>
    <lastmod>${now}</lastmod>
  </sitemap>
</sitemapindex>`;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const type = url.searchParams.get('type');

    const cacheHeaders = {
      ...corsHeaders,
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      'X-Robots-Tag': 'noindex',
    };

    // Sitemap index (default, no type param)
    if (!type || type === 'index') {
      return new Response(generateSitemapIndex(), { status: 200, headers: cacheHeaders });
    }

    // Static pages sitemap
    if (type === 'static') {
      return new Response(generateStaticSitemap(), { status: 200, headers: cacheHeaders });
    }

    console.log(`Generating ${type} sitemap...`);

    const [trendingMovies, trendingTV, popularMovies, popularTV, topRatedMovies, topRatedTV] =
      await Promise.all([
        fetchTrendingMovies(),
        fetchTrendingTV(),
        fetchPopularMovies(),
        fetchPopularTV(),
        fetchTopRatedMovies(),
        fetchTopRatedTV(),
      ]);

    const trendingMovieIds = new Set(trendingMovies.map(m => m.id));
    const trendingTVIds = new Set(trendingTV.map(t => t.id));

    if (type === 'movies') {
      const allMovies = [...trendingMovies, ...popularMovies, ...topRatedMovies];
      const sitemap = generateMovieSitemap(allMovies, trendingMovieIds);
      console.log(`Generated movie sitemap with ${new Set(allMovies.map(m => m.id)).size} entries`);
      return new Response(sitemap, { status: 200, headers: cacheHeaders });
    }

    if (type === 'tv') {
      const allTV = [...trendingTV, ...popularTV, ...topRatedTV];
      const sitemap = generateTVSitemap(allTV, trendingTVIds);
      console.log(`Generated TV sitemap with ${new Set(allTV.map(t => t.id)).size} entries`);
      return new Response(sitemap, { status: 200, headers: cacheHeaders });
    }

    // Legacy fallback — combine everything into a single sitemap
    const allMovies = [...trendingMovies, ...popularMovies, ...topRatedMovies];
    const allTV = [...trendingTV, ...popularTV, ...topRatedTV];
    const today = new Date().toISOString().split('T')[0];

    const legacyXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...new Map(allMovies.map(m => [m.id, m])).entries()].map(([id, m]) =>
  `  <url><loc>${SITE_URL}/movie/${id}</loc><lastmod>${m.release_date || today}</lastmod><priority>${getPriority(m.popularity, trendingMovieIds.has(id))}</priority></url>`
).join('\n')}
${[...new Map(allTV.map(t => [t.id, t])).entries()].map(([id, t]) =>
  `  <url><loc>${SITE_URL}/tv/${id}</loc><lastmod>${t.first_air_date || today}</lastmod><priority>${getPriority(t.popularity, trendingTVIds.has(id))}</priority></url>`
).join('\n')}
</urlset>`;

    return new Response(legacyXml, { status: 200, headers: cacheHeaders });

  } catch (error) {
    console.error('Sitemap generation error:', error);
    const fallback = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`;
    return new Response(fallback, {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
    });
  }
});
