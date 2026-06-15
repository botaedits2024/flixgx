import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const TMDB_API_KEY = '893e1103dea135f74d571b3ae1794603';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';
const SITE_NAME = 'StreamFlix';
const SITE_URL = Deno.env.get('SITE_URL') || 'https://flixgx.com';
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Social media crawler user agents
const CRAWLER_USER_AGENTS = [
  'facebookexternalhit',
  'Facebot',
  'Twitterbot',
  'LinkedInBot',
  'WhatsApp',
  'Slackbot',
  'TelegramBot',
  'Discordbot',
  'Pinterest',
  'Googlebot',
  'bingbot',
  'Applebot',
];

function isCrawler(userAgent: string | null): boolean {
  if (!userAgent) return false;
  return CRAWLER_USER_AGENTS.some(bot => 
    userAgent.toLowerCase().includes(bot.toLowerCase())
  );
}

async function fetchMovieDetails(id: number) {
  const [detailsRes, creditsRes] = await Promise.all([
    fetch(`${TMDB_BASE_URL}/movie/${id}?api_key=${TMDB_API_KEY}`),
    fetch(`${TMDB_BASE_URL}/movie/${id}/credits?api_key=${TMDB_API_KEY}`)
  ]);
  
  const details = await detailsRes.json();
  const credits = await creditsRes.json();
  
  return { details, credits };
}

async function fetchTVDetails(id: number) {
  const [detailsRes, creditsRes] = await Promise.all([
    fetch(`${TMDB_BASE_URL}/tv/${id}?api_key=${TMDB_API_KEY}`),
    fetch(`${TMDB_BASE_URL}/tv/${id}/credits?api_key=${TMDB_API_KEY}`)
  ]);
  
  const details = await detailsRes.json();
  const credits = await creditsRes.json();
  
  return { details, credits };
}

function generateMovieHTML(movie: any, credits: any, url: string): string {
  const title = movie.title || 'Unknown Movie';
  const year = movie.release_date?.split('-')[0] || '';
  const genres = movie.genres?.map((g: any) => g.name).slice(0, 3).join(', ') || '';
  const rating = movie.vote_average?.toFixed(1) || '0.0';
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : '';
  const director = credits?.crew?.find((c: any) => c.job === 'Director')?.name || '';
  const stars = credits?.cast?.slice(0, 3).map((c: any) => c.name).join(', ') || '';
  
  const pageTitle = `${title} (${year}) - Watch Now | ${SITE_NAME}`;
  const description = movie.overview?.slice(0, 155) || 
    `Watch ${title} on ${SITE_NAME}. ${genres}. Rated ${rating}/10.`;
  const image = movie.backdrop_path 
    ? `${IMAGE_BASE_URL}/original${movie.backdrop_path}`
    : movie.poster_path 
      ? `${IMAGE_BASE_URL}/w780${movie.poster_path}`
      : DEFAULT_OG_IMAGE;

  // JSON-LD structured data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Movie",
    "name": title,
    "description": movie.overview,
    "image": image,
    "datePublished": movie.release_date,
    "duration": movie.runtime ? `PT${movie.runtime}M` : undefined,
    "aggregateRating": movie.vote_average ? {
      "@type": "AggregateRating",
      "ratingValue": movie.vote_average,
      "bestRating": 10,
      "ratingCount": movie.vote_count
    } : undefined,
    "director": director ? { "@type": "Person", "name": director } : undefined,
    "actor": credits?.cast?.slice(0, 5).map((c: any) => ({
      "@type": "Person",
      "name": c.name
    })),
    "genre": movie.genres?.map((g: any) => g.name)
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  
  <!-- Primary Meta Tags -->
  <title>${pageTitle}</title>
  <meta name="title" content="${pageTitle}">
  <meta name="description" content="${description}">
  <meta name="keywords" content="${title}, ${genres}, movie, watch online, streaming, ${year}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${url}">
  
  <!-- Open Graph / Facebook -->
  <meta property="og:type" content="video.movie">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:width" content="1280">
  <meta property="og:image:height" content="720">
  <meta property="og:site_name" content="${SITE_NAME}">
  ${movie.release_date ? `<meta property="video:release_date" content="${movie.release_date}">` : ''}
  ${runtime ? `<meta property="video:duration" content="${movie.runtime * 60}">` : ''}
  ${director ? `<meta property="video:director" content="${director}">` : ''}
  ${credits?.cast?.slice(0, 3).map((c: any) => `<meta property="video:actor" content="${c.name}">`).join('\n  ') || ''}
  
  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:url" content="${url}">
  <meta name="twitter:title" content="${pageTitle}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${image}">
  
  <!-- Structured Data -->
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  
  <!-- Redirect to SPA for non-crawlers -->
  <meta http-equiv="refresh" content="0;url=${url}">
</head>
<body>
  <h1>${title}</h1>
  <p>${movie.overview}</p>
  ${year ? `<p>Year: ${year}</p>` : ''}
  ${genres ? `<p>Genres: ${genres}</p>` : ''}
  ${rating ? `<p>Rating: ${rating}/10</p>` : ''}
  ${director ? `<p>Director: ${director}</p>` : ''}
  ${stars ? `<p>Starring: ${stars}</p>` : ''}
  <a href="${url}">Watch ${title} on ${SITE_NAME}</a>
</body>
</html>`;
}

function generateTVShowHTML(show: any, credits: any, url: string): string {
  const title = show.name || 'Unknown TV Show';
  const year = show.first_air_date?.split('-')[0] || '';
  const genres = show.genres?.map((g: any) => g.name).slice(0, 3).join(', ') || '';
  const rating = show.vote_average?.toFixed(1) || '0.0';
  const creators = show.created_by?.map((c: any) => c.name).join(', ') || '';
  const stars = credits?.cast?.slice(0, 3).map((c: any) => c.name).join(', ') || '';
  
  const pageTitle = `${title} (${year}) - Watch All ${show.number_of_seasons || ''} Seasons | ${SITE_NAME}`;
  const description = show.overview?.slice(0, 155) || 
    `Watch ${title} on ${SITE_NAME}. ${show.number_of_seasons} seasons, ${show.number_of_episodes} episodes. ${genres}.`;
  const image = show.backdrop_path 
    ? `${IMAGE_BASE_URL}/original${show.backdrop_path}`
    : show.poster_path 
      ? `${IMAGE_BASE_URL}/w780${show.poster_path}`
      : DEFAULT_OG_IMAGE;

  // JSON-LD structured data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TVSeries",
    "name": title,
    "description": show.overview,
    "image": image,
    "startDate": show.first_air_date,
    "numberOfSeasons": show.number_of_seasons,
    "numberOfEpisodes": show.number_of_episodes,
    "aggregateRating": show.vote_average ? {
      "@type": "AggregateRating",
      "ratingValue": show.vote_average,
      "bestRating": 10,
      "ratingCount": show.vote_count
    } : undefined,
    "creator": show.created_by?.map((c: any) => ({
      "@type": "Person",
      "name": c.name
    })),
    "actor": credits?.cast?.slice(0, 5).map((c: any) => ({
      "@type": "Person",
      "name": c.name
    })),
    "genre": show.genres?.map((g: any) => g.name)
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  
  <!-- Primary Meta Tags -->
  <title>${pageTitle}</title>
  <meta name="title" content="${pageTitle}">
  <meta name="description" content="${description}">
  <meta name="keywords" content="${title}, ${genres}, TV show, series, watch online, streaming, ${year}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${url}">
  
  <!-- Open Graph / Facebook -->
  <meta property="og:type" content="video.tv_show">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:width" content="1280">
  <meta property="og:image:height" content="720">
  <meta property="og:site_name" content="${SITE_NAME}">
  ${show.first_air_date ? `<meta property="video:release_date" content="${show.first_air_date}">` : ''}
  ${creators ? `<meta property="video:director" content="${creators}">` : ''}
  ${credits?.cast?.slice(0, 3).map((c: any) => `<meta property="video:actor" content="${c.name}">`).join('\n  ') || ''}
  
  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:url" content="${url}">
  <meta name="twitter:title" content="${pageTitle}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${image}">
  
  <!-- Structured Data -->
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  
  <!-- Redirect to SPA for non-crawlers -->
  <meta http-equiv="refresh" content="0;url=${url}">
</head>
<body>
  <h1>${title}</h1>
  <p>${show.overview}</p>
  ${year ? `<p>Year: ${year}</p>` : ''}
  ${genres ? `<p>Genres: ${genres}</p>` : ''}
  ${rating ? `<p>Rating: ${rating}/10</p>` : ''}
  ${show.number_of_seasons ? `<p>Seasons: ${show.number_of_seasons}</p>` : ''}
  ${show.number_of_episodes ? `<p>Episodes: ${show.number_of_episodes}</p>` : ''}
  ${creators ? `<p>Created by: ${creators}</p>` : ''}
  ${stars ? `<p>Starring: ${stars}</p>` : ''}
  <a href="${url}">Watch ${title} on ${SITE_NAME}</a>
</body>
</html>`;
}

function generateErrorHTML(message: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${SITE_NAME}</title>
  <meta name="description" content="Stream your favorite movies and TV shows on ${SITE_NAME}">
</head>
<body>
  <h1>${SITE_NAME}</h1>
  <p>${message}</p>
</body>
</html>`;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const userAgent = req.headers.get('user-agent');
    
    // Parse path: /og-meta/movie/123 or /og-meta/tv/456
    const pathParts = url.pathname.split('/').filter(Boolean);
    // pathParts: ['og-meta', 'movie', '123'] or ['og-meta', 'tv', '456']
    
    const mediaType = pathParts[1]; // 'movie' or 'tv'
    const mediaId = parseInt(pathParts[2] || '0');
    
    // Get the original page URL
    const siteUrl = Deno.env.get('SITE_URL') || url.searchParams.get('site_url') || 'https://flixgx.com';
    const originalUrl = `${siteUrl}/${mediaType}/${mediaId}`;
    
    console.log(`OG Meta request: type=${mediaType}, id=${mediaId}, userAgent=${userAgent?.slice(0, 50)}`);
    
    // Only serve pre-rendered HTML for crawlers, redirect others
    if (!isCrawler(userAgent)) {
      return new Response(null, {
        status: 302,
        headers: {
          ...corsHeaders,
          'Location': originalUrl
        }
      });
    }

    if (!mediaType || !mediaId || !['movie', 'tv'].includes(mediaType)) {
      return new Response(generateErrorHTML('Content not found'), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'text/html; charset=utf-8' }
      });
    }

    let html: string;

    if (mediaType === 'movie') {
      const { details, credits } = await fetchMovieDetails(mediaId);
      if (details.success === false) {
        return new Response(generateErrorHTML('Movie not found'), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'text/html; charset=utf-8' }
        });
      }
      html = generateMovieHTML(details, credits, originalUrl);
    } else {
      const { details, credits } = await fetchTVDetails(mediaId);
      if (details.success === false) {
        return new Response(generateErrorHTML('TV show not found'), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'text/html; charset=utf-8' }
        });
      }
      html = generateTVShowHTML(details, credits, originalUrl);
    }

    return new Response(html, {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
      }
    });

  } catch (error) {
    console.error('OG Meta error:', error);
    return new Response(generateErrorHTML('An error occurred'), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'text/html; charset=utf-8' }
    });
  }
});
