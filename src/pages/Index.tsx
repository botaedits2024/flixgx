import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import SEO from '@/components/SEO';
import HeroSection from '@/components/HeroSection';
import ContentRow from '@/components/ContentRow';
import ContinueWatchingRow from '@/components/ContinueWatchingRow';
import Top10Row from '@/components/Top10Row';
import { 
  fetchTrending, 
  fetchPopularMovies, 
  fetchPopularTV, 
  fetchTopRated,
  fetchNowPlayingMovies,
  fetchUpcomingMovies,
  fetchTopRatedTV,
  fetchAiringTodayTV,
  fetchContentByIds
} from '@/lib/tmdb';
import { getTrendingNowIds, getTopIds } from '@/lib/contentConfig';
import { Tv, Film, Sparkles, Play, Star, Award, Zap } from 'lucide-react';

const Index = () => {
  const trendingNowIds = getTrendingNowIds();
  const topIds = getTopIds();

  const { data: trending, isLoading: trendingLoading } = useQuery({
    queryKey: ['trending'],
    queryFn: fetchTrending,
  });

  const { data: configTrending, isLoading: configTrendingLoading } = useQuery({
    queryKey: ['configTrending', trendingNowIds],
    queryFn: () => fetchContentByIds(trendingNowIds),
    enabled: trendingNowIds.length > 0,
  });

  const { data: configTop10, isLoading: configTop10Loading } = useQuery({
    queryKey: ['configTop10', topIds],
    queryFn: () => fetchContentByIds(topIds),
    enabled: topIds.length > 0,
  });

  const { data: popularMovies, isLoading: moviesLoading } = useQuery({
    queryKey: ['popularMovies'],
    queryFn: fetchPopularMovies,
  });

  const { data: popularTV, isLoading: tvLoading } = useQuery({
    queryKey: ['popularTV'],
    queryFn: fetchPopularTV,
  });

  const { data: topRated, isLoading: topRatedLoading } = useQuery({
    queryKey: ['topRated'],
    queryFn: fetchTopRated,
  });

  const { data: nowPlaying, isLoading: nowPlayingLoading } = useQuery({
    queryKey: ['nowPlaying'],
    queryFn: fetchNowPlayingMovies,
  });

  const { data: upcoming, isLoading: upcomingLoading } = useQuery({
    queryKey: ['upcoming'],
    queryFn: fetchUpcomingMovies,
  });

  const { data: topRatedTV, isLoading: topRatedTVLoading } = useQuery({
    queryKey: ['topRatedTV'],
    queryFn: fetchTopRatedTV,
  });

  const { data: airingToday, isLoading: airingTodayLoading } = useQuery({
    queryKey: ['airingToday'],
    queryFn: fetchAiringTodayTV,
  });

  const heroMovies = trending?.slice(0, 10) || [];

  return (
    <div className="min-h-screen bg-background overflow-x-hidden" role="main">
      <SEO
        title="StreamFlix - Premium Streaming Platform | Movies & TV Shows"
        description="Stream unlimited movies and TV shows in stunning 4K HDR quality. Enjoy thousands of titles with Dolby Atmos sound, ad-free viewing, and multi-device support. Start your free trial today!"
        keywords={['streaming', 'movies', 'TV shows', '4K', 'HDR', 'Dolby Atmos', 'watch online', 'entertainment', 'premium streaming', 'free trial']}
        structuredData={[
          {
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'What is StreamFlix?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'StreamFlix is a premium streaming platform offering thousands of movies and TV shows in stunning 4K HDR quality with Dolby Atmos sound. Stream on any device, ad-free.',
                },
              },
              {
                '@type': 'Question',
                name: 'How much does StreamFlix cost?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'StreamFlix offers plans starting at $9.99/month for HD streaming. Premium plans at $14.99/month include 4K Ultra HD, offline downloads, and multiple profiles. A 30-day free trial is available.',
                },
              },
              {
                '@type': 'Question',
                name: 'What devices does StreamFlix support?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'StreamFlix is available on Web browsers, iOS, Android, Smart TVs, gaming consoles, and streaming devices like Roku and Fire TV.',
                },
              },
              {
                '@type': 'Question',
                name: 'Can I download movies and shows to watch offline?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes! Premium and Family plan subscribers can download movies and TV shows for offline viewing on mobile devices.',
                },
              },
            ],
          },
        ]}
      />
      <Navbar />
      <HeroSection movies={heroMovies} isLoading={trendingLoading} />
      
      {/* Premium Features Banner */}
      {/* Content sections with luxury spacing */}
      <div className="relative z-10 pt-8 sm:pt-12 lg:pt-16 pb-12 sm:pb-20 lg:pb-28">
        <div className="relative space-y-2 sm:space-y-4 lg:space-y-6">
          <ContinueWatchingRow />
          
          <Top10Row 
            title="Top 10 Content Today" 
            movies={configTop10 || []} 
            isLoading={configTop10Loading} 
          />
          
          <ContentRow 
            title="Trending Now" 
            subtitle="What's hot right now"
            movies={configTrending || []} 
            isLoading={configTrendingLoading} 
          />
          
          <ContentRow 
            title="Now Playing" 
            subtitle="In theaters now"
            movies={nowPlaying || []} 
            isLoading={nowPlayingLoading} 
          />
          
          <ContentRow 
            title="Popular Movies" 
            subtitle="Trending this week"
            movies={popularMovies || []} 
            isLoading={moviesLoading} 
          />
          
          {/* Premium CTA Section */}
          <div className="py-8 sm:py-12 lg:py-16">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
              <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-primary/20 via-primary/10 to-card border border-primary/20">
                {/* Animated background */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent animate-pulse" style={{ animationDuration: '4s' }} />
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
                <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-primary/5 rounded-full blur-2xl" />
                
                <div className="relative p-6 sm:p-8 lg:p-12 flex flex-col lg:flex-row items-center gap-6 lg:gap-12">
                  <div className="flex-1 text-center lg:text-left">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/20 border border-primary/30 mb-4">
                      <Sparkles className="w-4 h-4 text-primary" />
                      <span className="text-primary text-xs sm:text-sm font-semibold tracking-wide">PREMIUM EXPERIENCE</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-display text-foreground tracking-wide mb-3 sm:mb-4">
                      UNLIMITED <span className="text-primary">ENTERTAINMENT</span>
                    </h2>
                    <p className="text-muted-foreground text-sm sm:text-base lg:text-lg max-w-xl mx-auto lg:mx-0">
                      Get access to thousands of movies, TV shows, and exclusive content. Start your premium journey today.
                    </p>
                    
                    <div className="flex flex-wrap justify-center lg:justify-start gap-4 sm:gap-6 mt-6 sm:mt-8">
                      <div className="flex items-center gap-2">
                        <Film className="w-5 h-5 text-primary" />
                        <span className="text-foreground text-sm sm:text-base font-medium">50K+ Movies</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Tv className="w-5 h-5 text-primary" />
                        <span className="text-foreground text-sm sm:text-base font-medium">10K+ Shows</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Star className="w-5 h-5 text-primary fill-primary" />
                        <span className="text-foreground text-sm sm:text-base font-medium">4.9 Rating</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                    <Link to="/premium" className="group relative px-6 sm:px-8 py-3 sm:py-4 rounded-xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground font-bold text-sm sm:text-base transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-primary/30 overflow-hidden">
                      <span className="relative z-10 flex items-center gap-2">
                        <Play className="w-5 h-5 fill-current" />
                        Start Free Trial
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                    </Link>
                    <Link to="/premium" className="px-6 sm:px-8 py-3 sm:py-4 rounded-xl bg-foreground/10 text-foreground font-semibold text-sm sm:text-base border border-foreground/20 transition-all duration-300 hover:bg-foreground/20 hover:scale-105">
                      Learn More
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <ContentRow 
            title="Upcoming Movies" 
            subtitle="Coming soon"
            movies={upcoming || []} 
            isLoading={upcomingLoading} 
          />
          
          <ContentRow 
            title="Popular TV Shows" 
            subtitle="Top series to watch"
            movies={popularTV || []} 
            isLoading={tvLoading} 
          />
          
          <ContentRow 
            title="Airing Today" 
            subtitle="New episodes today"
            movies={airingToday || []} 
            isLoading={airingTodayLoading} 
          />
          
          <ContentRow 
            title="Top Rated Movies" 
            subtitle="Highly acclaimed"
            movies={topRated || []} 
            isLoading={topRatedLoading} 
          />
          
          <ContentRow 
            title="Top Rated TV Shows" 
            subtitle="Critically acclaimed series"
            movies={topRatedTV || []} 
            isLoading={topRatedTVLoading} 
          />
        </div>
      </div>

      {/* Premium Footer */}
      <footer className="relative py-16 sm:py-20 lg:py-24 border-t border-border/30 overflow-hidden">
        {/* Background gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-card via-background to-background" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-radial from-primary/5 to-transparent rounded-full blur-3xl" />
        
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          {/* Top Section - Brand & Newsletter */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 mb-12 lg:mb-16 pb-12 lg:pb-16 border-b border-border/20">
            {/* Brand */}
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-xl shadow-primary/20">
                  <span className="text-primary-foreground font-bold text-xl sm:text-2xl">S</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-foreground font-display text-xl sm:text-2xl tracking-[0.2em]">STREAMFLIX</span>
                  <span className="text-primary/70 text-[10px] sm:text-xs font-semibold tracking-[0.3em]">PREMIUM STREAMING</span>
                </div>
              </div>
              <p className="text-muted-foreground text-sm sm:text-base max-w-md leading-relaxed">
                Experience unlimited entertainment with stunning 4K quality, immersive Dolby Atmos sound, and exclusive content you won't find anywhere else.
              </p>
              
              {/* Trust Badges */}
              <div className="flex flex-wrap gap-3 sm:gap-4">
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-card border border-border/50">
                  <Award className="w-4 h-4 text-primary" />
                  <span className="text-foreground text-xs sm:text-sm font-medium">Best Streaming 2024</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-card border border-border/50">
                  <Zap className="w-4 h-4 text-primary" />
                  <span className="text-foreground text-xs sm:text-sm font-medium">Lightning Fast</span>
                </div>
              </div>
            </div>
            
            {/* Newsletter */}
            <div className="space-y-4 lg:text-right">
              <h3 className="text-foreground font-display text-lg sm:text-xl tracking-wide">STAY UPDATED</h3>
              <p className="text-muted-foreground text-sm">Get notified about new releases and exclusive offers.</p>
              <div className="flex flex-col sm:flex-row gap-3 lg:justify-end">
                <input 
                  type="email" 
                  placeholder="Enter your email" 
                  className="flex-1 lg:max-w-xs px-4 py-3 rounded-xl bg-card border border-border/50 text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
                />
                <button className="px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground font-semibold text-sm transition-all hover:scale-105 hover:shadow-lg hover:shadow-primary/25">
                  Subscribe
                </button>
              </div>
            </div>
          </div>
          
          {/* Links Section */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 lg:gap-12 mb-12 lg:mb-16">
            <div>
              <h4 className="text-foreground font-semibold text-sm sm:text-base mb-4 lg:mb-6 flex items-center gap-2">
                <div className="w-1 h-4 bg-gradient-to-b from-primary to-primary/50 rounded-full" />
                Browse
              </h4>
              <ul className="space-y-2.5 lg:space-y-3">
                <li><Link to="/categories" className="text-muted-foreground hover:text-primary text-xs sm:text-sm transition-colors duration-300 inline-flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-px bg-primary transition-all duration-300" />Movies</Link></li>
                <li><Link to="/categories" className="text-muted-foreground hover:text-primary text-xs sm:text-sm transition-colors duration-300 inline-flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-px bg-primary transition-all duration-300" />TV Shows</Link></li>
                <li><Link to="/categories" className="text-muted-foreground hover:text-primary text-xs sm:text-sm transition-colors duration-300 inline-flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-px bg-primary transition-all duration-300" />New Releases</Link></li>
                <li><Link to="/categories" className="text-muted-foreground hover:text-primary text-xs sm:text-sm transition-colors duration-300 inline-flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-px bg-primary transition-all duration-300" />Coming Soon</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-foreground font-semibold text-sm sm:text-base mb-4 lg:mb-6 flex items-center gap-2">
                <div className="w-1 h-4 bg-gradient-to-b from-primary to-primary/50 rounded-full" />
                Genres
              </h4>
              <ul className="space-y-2.5 lg:space-y-3">
                <li><Link to="/categories" className="text-muted-foreground hover:text-primary text-xs sm:text-sm transition-colors duration-300 inline-flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-px bg-primary transition-all duration-300" />Action</Link></li>
                <li><Link to="/categories" className="text-muted-foreground hover:text-primary text-xs sm:text-sm transition-colors duration-300 inline-flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-px bg-primary transition-all duration-300" />Comedy</Link></li>
                <li><Link to="/categories" className="text-muted-foreground hover:text-primary text-xs sm:text-sm transition-colors duration-300 inline-flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-px bg-primary transition-all duration-300" />Drama</Link></li>
                <li><Link to="/categories" className="text-muted-foreground hover:text-primary text-xs sm:text-sm transition-colors duration-300 inline-flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-px bg-primary transition-all duration-300" />Sci-Fi</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-foreground font-semibold text-sm sm:text-base mb-4 lg:mb-6 flex items-center gap-2">
                <div className="w-1 h-4 bg-gradient-to-b from-primary to-primary/50 rounded-full" />
                Support
              </h4>
              <ul className="space-y-2.5 lg:space-y-3">
                <li><a href="#" className="text-muted-foreground hover:text-primary text-xs sm:text-sm transition-colors duration-300 inline-flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-px bg-primary transition-all duration-300" />Help Center</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary text-xs sm:text-sm transition-colors duration-300 inline-flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-px bg-primary transition-all duration-300" />Contact Us</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary text-xs sm:text-sm transition-colors duration-300 inline-flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-px bg-primary transition-all duration-300" />FAQ</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary text-xs sm:text-sm transition-colors duration-300 inline-flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-px bg-primary transition-all duration-300" />Feedback</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-foreground font-semibold text-sm sm:text-base mb-4 lg:mb-6 flex items-center gap-2">
                <div className="w-1 h-4 bg-gradient-to-b from-primary to-primary/50 rounded-full" />
                Legal
              </h4>
              <ul className="space-y-2.5 lg:space-y-3">
                <li><Link to="/premium" className="text-muted-foreground hover:text-primary text-xs sm:text-sm transition-colors duration-300 inline-flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-px bg-primary transition-all duration-300" />Privacy Policy</Link></li>
                <li><Link to="/premium" className="text-muted-foreground hover:text-primary text-xs sm:text-sm transition-colors duration-300 inline-flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-px bg-primary transition-all duration-300" />Terms of Service</Link></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary text-xs sm:text-sm transition-colors duration-300 inline-flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-px bg-primary transition-all duration-300" />Cookies</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-primary text-xs sm:text-sm transition-colors duration-300 inline-flex items-center gap-2 group"><span className="w-0 group-hover:w-2 h-px bg-primary transition-all duration-300" />Licenses</a></li>
              </ul>
            </div>
          </div>
          
          {/* Bottom Bar */}
          <div className="pt-8 lg:pt-10 border-t border-border/20 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-muted-foreground text-xs sm:text-sm">
              © 2026 StreamFlix. All rights reserved. Made with ❤️ for movie lovers.
            </p>
            <div className="flex items-center gap-4 lg:gap-6">
              <span className="text-muted-foreground text-xs sm:text-sm">Available on:</span>
              <div className="flex items-center gap-2 lg:gap-3">
                <div className="px-3 py-1.5 bg-card rounded-lg text-foreground text-xs font-medium border border-border/50 hover:border-primary/50 hover:text-primary transition-all cursor-pointer">iOS</div>
                <div className="px-3 py-1.5 bg-card rounded-lg text-foreground text-xs font-medium border border-border/50 hover:border-primary/50 hover:text-primary transition-all cursor-pointer">Android</div>
                <div className="px-3 py-1.5 bg-card rounded-lg text-foreground text-xs font-medium border border-border/50 hover:border-primary/50 hover:text-primary transition-all cursor-pointer">Smart TV</div>
                <div className="hidden sm:block px-3 py-1.5 bg-card rounded-lg text-foreground text-xs font-medium border border-border/50 hover:border-primary/50 hover:text-primary transition-all cursor-pointer">Web</div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;