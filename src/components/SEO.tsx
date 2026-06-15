import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'video.movie' | 'video.tv_show';
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  keywords?: string[];
  noIndex?: boolean;
  /** Pass a full @graph array or a single schema.org object */
  structuredData?: object | object[];
}

const SEO = ({
  title = 'StreamFlix - Premium Streaming Platform',
  description = 'Stream unlimited movies and TV shows in stunning 4K HDR quality. Enjoy thousands of titles with Dolby Atmos sound, ad-free viewing, and multi-device support.',
  image = '/og-image.png',
  url,
  type = 'website',
  publishedTime,
  modifiedTime,
  author,
  keywords = ['streaming', 'movies', 'TV shows', '4K', 'HDR', 'entertainment', 'watch online'],
  noIndex = false,
  structuredData,
}: SEOProps) => {
  const siteName = 'StreamFlix';
  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://flixgx.com';
  const fullTitle = title.includes('StreamFlix') ? title : `${title} | StreamFlix`;
  const canonicalUrl = url || (typeof window !== 'undefined' ? window.location.href : siteUrl);

  const absoluteImage = image.startsWith('http') ? image : `${siteUrl}${image}`;

  // Default structured data for the website
  const defaultGraph = [
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      name: siteName,
      description,
      url: siteUrl,
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${siteUrl}/?search={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: siteName,
      url: siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/favicon.ico`,
      },
    },
  ];

  // Build the final JSON-LD graph
  let jsonLd: object;
  if (structuredData) {
    const nodes = Array.isArray(structuredData) ? structuredData : [structuredData];
    jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [...defaultGraph, ...nodes],
    };
  } else {
    jsonLd = {
      '@context': 'https://schema.org',
      '@graph': defaultGraph,
    };
  }

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords.join(', ')} />
      <meta name="author" content={author || siteName} />
      <link rel="canonical" href={canonicalUrl} />

      {/* Robots */}
      {noIndex && <meta name="robots" content="noindex, nofollow" />}

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={absoluteImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={title} />
      <meta property="og:locale" content="en_US" />

      {/* Article specific */}
      {publishedTime && <meta property="article:published_time" content={publishedTime} />}
      {modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@StreamFlix" />
      <meta name="twitter:creator" content="@StreamFlix" />
      <meta name="twitter:url" content={canonicalUrl} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={absoluteImage} />
      <meta name="twitter:image:alt" content={title} />

      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify(jsonLd)}
      </script>
    </Helmet>
  );
};

export default SEO;

// ---------------------------------------------------------------------------
// Schema generators
// ---------------------------------------------------------------------------

/** Generate a rich Movie schema node (to be embedded in @graph) */
export const generateMovieSchema = (movie: {
  id?: number;
  title: string;
  description: string;
  image: string;
  posterImage?: string;
  releaseDate?: string;
  rating?: number;
  ratingCount?: number;
  contentRating?: string;
  director?: string;
  actors?: string[];
  duration?: string;        // ISO 8601 e.g. "PT148M"
  genre?: string[];
  trailerUrl?: string;
  siteUrl?: string;
}) => {
  const base = typeof window !== 'undefined' ? window.location.origin : 'https://flixgx.com';
  const pageUrl = movie.id ? `${base}/movie/${movie.id}` : base;

  const node: Record<string, unknown> = {
    '@type': 'Movie',
    '@id': `${pageUrl}#movie`,
    url: pageUrl,
    name: movie.title,
    description: movie.description,
    image: [movie.image, movie.posterImage].filter(Boolean),
    datePublished: movie.releaseDate,
    genre: movie.genre,
    inLanguage: 'en',
  };

  if (movie.duration) node.duration = movie.duration;
  if (movie.contentRating) node.contentRating = movie.contentRating;

  if (movie.rating != null) {
    node.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(movie.rating.toFixed(1)),
      bestRating: 10,
      worstRating: 1,
      ratingCount: movie.ratingCount ?? 1000,
    };
  }

  if (movie.director) {
    node.director = { '@type': 'Person', name: movie.director };
  }

  if (movie.actors?.length) {
    node.actor = movie.actors.map(name => ({ '@type': 'Person', name }));
  }

  if (movie.trailerUrl) {
    node.trailer = {
      '@type': 'VideoObject',
      name: `${movie.title} — Official Trailer`,
      embedUrl: movie.trailerUrl,
      thumbnailUrl: movie.image,
    };
  }

  return node;
};

/** Generate a rich TVSeries schema node */
export const generateTVShowSchema = (show: {
  id?: number;
  name: string;
  description: string;
  image: string;
  posterImage?: string;
  startDate?: string;
  endDate?: string;
  rating?: number;
  ratingCount?: number;
  contentRating?: string;
  creators?: string[];
  actors?: string[];
  numberOfSeasons?: number;
  numberOfEpisodes?: number;
  genre?: string[];
  trailerUrl?: string;
  status?: string;
}) => {
  const base = typeof window !== 'undefined' ? window.location.origin : 'https://flixgx.com';
  const pageUrl = show.id ? `${base}/tv/${show.id}` : base;

  const node: Record<string, unknown> = {
    '@type': 'TVSeries',
    '@id': `${pageUrl}#tvseries`,
    url: pageUrl,
    name: show.name,
    description: show.description,
    image: [show.image, show.posterImage].filter(Boolean),
    startDate: show.startDate,
    genre: show.genre,
    inLanguage: 'en',
  };

  if (show.endDate) node.endDate = show.endDate;
  if (show.numberOfSeasons) node.numberOfSeasons = show.numberOfSeasons;
  if (show.numberOfEpisodes) node.numberOfEpisodes = show.numberOfEpisodes;
  if (show.contentRating) node.contentRating = show.contentRating;
  if (show.status) {
    // Map TMDB status to schema.org
    const statusMap: Record<string, string> = {
      'Returning Series': 'https://schema.org/TVSeries',
      'Ended': 'https://schema.org/EndedMedia',
      'Canceled': 'https://schema.org/EndedMedia',
    };
    if (statusMap[show.status]) node.url = statusMap[show.status];
  }

  if (show.rating != null) {
    node.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(show.rating.toFixed(1)),
      bestRating: 10,
      worstRating: 1,
      ratingCount: show.ratingCount ?? 1000,
    };
  }

  if (show.creators?.length) {
    node.creator = show.creators.map(name => ({ '@type': 'Person', name }));
  }

  if (show.actors?.length) {
    node.actor = show.actors.map(name => ({ '@type': 'Person', name }));
  }

  if (show.trailerUrl) {
    node.trailer = {
      '@type': 'VideoObject',
      name: `${show.name} — Official Trailer`,
      embedUrl: show.trailerUrl,
      thumbnailUrl: show.image,
    };
  }

  return node;
};

/** Breadcrumb list schema node */
export const generateBreadcrumbSchema = (items: { name: string; url: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: item.url,
  })),
});

/** Organization schema */
export const generateOrganizationSchema = () => ({
  '@type': 'Organization',
  name: 'StreamFlix',
  url: typeof window !== 'undefined' ? window.location.origin : '',
  logo: typeof window !== 'undefined' ? `${window.location.origin}/favicon.ico` : '',
  sameAs: [
    'https://twitter.com/StreamFlix',
    'https://facebook.com/StreamFlix',
    'https://instagram.com/StreamFlix',
  ],
});
