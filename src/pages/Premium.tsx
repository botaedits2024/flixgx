import Navbar from '@/components/Navbar';
import SEO from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Crown, Tv, Film, Headphones, Shield, Sparkles, Play, Star, Check, Zap, Download, Users, Globe, ChevronRight, Monitor, Smartphone, Tablet, Gamepad2, ArrowRight, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchTrending, fetchPopularMovies, getImageUrl } from '@/lib/tmdb';

const plans = [
  {
    name: 'Basic',
    price: 9.99,
    period: 'month',
    description: 'Perfect for starters',
    features: [
      'HD streaming quality',
      'Watch on 1 device',
      'Full content library',
      'Cancel anytime',
    ],
    notIncluded: ['4K Ultra HD', 'Offline downloads', 'Multiple profiles'],
    popular: false,
    icon: Monitor,
    color: 'from-slate-500 to-slate-600',
  },
  {
    name: 'Premium',
    price: 14.99,
    period: 'month',
    description: 'Best value',
    features: [
      '4K Ultra HD + HDR',
      'Watch on 4 devices',
      'Dolby Atmos sound',
      'Offline downloads',
      'Ad-free experience',
      'Exclusive premieres',
    ],
    notIncluded: [],
    popular: true,
    icon: Crown,
    color: 'from-amber-500 to-orange-600',
  },
  {
    name: 'Family',
    price: 19.99,
    period: 'month',
    description: 'Share the fun',
    features: [
      '4K Ultra HD + HDR',
      'Watch on 6 devices',
      'Dolby Atmos sound',
      'Offline downloads',
      'Ad-free experience',
      'Exclusive premieres',
      '5 unique profiles',
      'Kids safe mode',
    ],
    notIncluded: [],
    popular: false,
    icon: Users,
    color: 'from-violet-500 to-purple-600',
  },
];

const features = [
  {
    icon: Crown,
    title: '4K Ultra HD',
    description: 'Crystal clear visuals with HDR support',
    gradient: 'from-amber-500 to-orange-600',
  },
  {
    icon: Headphones,
    title: 'Dolby Atmos',
    description: 'Immersive surround sound experience',
    gradient: 'from-purple-500 to-pink-600',
  },
  {
    icon: Download,
    title: 'Download',
    description: 'Watch offline anywhere you go',
    gradient: 'from-blue-500 to-cyan-600',
  },
  {
    icon: Shield,
    title: 'No Ads',
    description: 'Pure uninterrupted entertainment',
    gradient: 'from-green-500 to-emerald-600',
  },
];

const devices = [
  { icon: Tv, name: 'Smart TV' },
  { icon: Monitor, name: 'Desktop' },
  { icon: Smartphone, name: 'Mobile' },
  { icon: Tablet, name: 'Tablet' },
  { icon: Gamepad2, name: 'Console' },
];

const faqs = [
  {
    question: 'How does the free trial work?',
    answer: 'Start with 30 days of premium access completely free. No credit card required. Experience everything we have to offer, and only pay if you decide to continue.',
  },
  {
    question: 'Can I change my plan later?',
    answer: 'Absolutely! You can upgrade, downgrade, or cancel your subscription at any time. Changes take effect at the start of your next billing cycle.',
  },
  {
    question: 'What devices can I watch on?',
    answer: 'Stream on Smart TVs, game consoles, streaming devices, phones, tablets, and computers. Your account works across all your devices.',
  },
  {
    question: 'Is there a family sharing option?',
    answer: 'Yes! Our Family plan allows up to 5 profiles and 6 simultaneous streams, perfect for households with multiple viewers.',
  },
];

const Premium = () => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Fetch movies for visuals
  const { data: trendingMovies } = useQuery({
    queryKey: ['trending-premium'],
    queryFn: fetchTrending,
  });

  const { data: popularMovies } = useQuery({
    queryKey: ['popular-premium'],
    queryFn: fetchPopularMovies,
  });

  const heroMovies = trendingMovies?.slice(0, 6) || [];
  const floatingPosters = popularMovies?.slice(0, 8) || [];

  const getPrice = (price: number) => {
    if (billingCycle === 'yearly') {
      return (price * 10).toFixed(2);
    }
    return price.toFixed(2);
  };

  const pricingSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'StreamFlix Premium Subscription',
    description: 'Unlimited streaming in 4K Ultra HD with Dolby Atmos sound. Watch on multiple devices, download for offline viewing, and enjoy an ad-free experience.',
    brand: {
      '@type': 'Brand',
      name: 'StreamFlix',
    },
    offers: plans.map(plan => ({
      '@type': 'Offer',
      name: plan.name,
      price: plan.price,
      priceCurrency: 'USD',
      priceValidUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      availability: 'https://schema.org/InStock',
    })),
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <SEO
        title="Premium Plans - Start Your Free Trial"
        description="Get unlimited streaming in 4K Ultra HD with Dolby Atmos sound. Choose from Basic, Premium, or Family plans. Start your 30-day free trial today - no credit card required!"
        keywords={['premium', 'subscription', 'pricing', 'free trial', '4K streaming', 'Dolby Atmos', 'ad-free', 'plans']}
        structuredData={pricingSchema}
      />
      <Navbar />
      
      {/* Hero Section with Movie Backdrop */}
      <section className="relative pt-16 pb-8 sm:pt-20 sm:pb-12 lg:pt-24 lg:pb-16 overflow-hidden min-h-[85vh] sm:min-h-[90vh] flex items-center">
        {/* Movie backdrop collage */}
        <div className="absolute inset-0">
          {heroMovies[0]?.backdrop_path && (
            <img 
              src={getImageUrl(heroMovies[0].backdrop_path, 'original')} 
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-30"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-background" />
        </div>

        {/* Floating movie posters - Desktop only */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none hidden lg:block">
          {floatingPosters.slice(0, 4).map((movie, index) => (
            <div
              key={movie.id}
              className="absolute w-32 xl:w-40 rounded-xl overflow-hidden shadow-2xl border border-white/10 opacity-60 hover:opacity-90 transition-opacity duration-500"
              style={{
                left: index % 2 === 0 ? `${5 + index * 2}%` : 'auto',
                right: index % 2 === 1 ? `${5 + (index - 1) * 2}%` : 'auto',
                top: `${15 + index * 18}%`,
                transform: `rotate(${index % 2 === 0 ? -8 + index * 2 : 8 - index * 2}deg)`,
                animation: `float ${4 + index}s ease-in-out infinite`,
                animationDelay: `${index * 0.5}s`,
              }}
            >
              {movie.poster_path && (
                <img 
                  src={getImageUrl(movie.poster_path, 'w500')} 
                  alt={movie.title || movie.name}
                  className="w-full h-auto"
                />
              )}
            </div>
          ))}
          {floatingPosters.slice(4, 8).map((movie, index) => (
            <div
              key={movie.id}
              className="absolute w-28 xl:w-36 rounded-xl overflow-hidden shadow-2xl border border-white/10 opacity-40 hover:opacity-80 transition-opacity duration-500"
              style={{
                left: index % 2 === 0 ? `${8 + index * 3}%` : 'auto',
                right: index % 2 === 1 ? `${8 + (index - 1) * 3}%` : 'auto',
                bottom: `${10 + index * 12}%`,
                transform: `rotate(${index % 2 === 0 ? 6 - index : -6 + index}deg)`,
                animation: `float ${5 + index}s ease-in-out infinite reverse`,
                animationDelay: `${index * 0.7}s`,
              }}
            >
              {movie.poster_path && (
                <img 
                  src={getImageUrl(movie.poster_path, 'w500')} 
                  alt={movie.title || movie.name}
                  className="w-full h-auto"
                />
              )}
            </div>
          ))}
        </div>

        {/* Animated gradient orbs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] sm:w-[700px] h-[400px] sm:h-[500px] bg-primary/25 rounded-full blur-[120px] sm:blur-[150px] opacity-70 animate-pulse" style={{ animationDuration: '4s' }} />
          <div className="absolute top-1/3 -left-20 w-[200px] sm:w-[300px] h-[200px] sm:h-[300px] bg-purple-500/20 rounded-full blur-[80px] sm:blur-[100px]" />
          <div className="absolute top-1/2 -right-20 w-[200px] sm:w-[250px] h-[200px] sm:h-[250px] bg-orange-500/20 rounded-full blur-[80px] sm:blur-[100px]" />
        </div>
        
        <div className="relative container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-primary/20 border border-primary/30 mb-4 sm:mb-6 backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary animate-pulse" />
              <span className="text-primary text-xs sm:text-sm font-bold tracking-wider">30 DAYS FREE TRIAL</span>
            </div>
            
            {/* Main heading */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-display text-foreground tracking-tight mb-4 sm:mb-6 leading-[1.05]">
              Unlimited Movies,
              <br />
              <span className="text-gradient-amber">Zero Limits</span>
            </h1>
            
            <p className="text-muted-foreground text-base sm:text-lg lg:text-xl max-w-xl mx-auto mb-6 sm:mb-8 px-4">
              50,000+ titles, exclusive content, and premium features. Start streaming today.
            </p>

            {/* Movie poster strip - Mobile */}
            <div className="flex justify-center gap-2 sm:gap-3 mb-6 sm:mb-8 lg:hidden overflow-hidden px-4">
              {heroMovies.slice(0, 5).map((movie, index) => (
                <div 
                  key={movie.id}
                  className="w-16 sm:w-20 rounded-lg overflow-hidden shadow-xl border border-white/10 flex-shrink-0"
                  style={{
                    transform: `rotate(${index === 2 ? 0 : (index < 2 ? -5 + index * 2 : 5 - (4 - index) * 2)}deg) scale(${index === 2 ? 1.1 : 0.95})`,
                  }}
                >
                {movie.poster_path && (
                  <img 
                    src={getImageUrl(movie.poster_path, 'w500')} 
                    alt={movie.title || movie.name}
                    className="w-full h-auto"
                  />
                )}
                </div>
              ))}
            </div>
            
            {/* CTA Button */}
            <Button className="group relative px-8 sm:px-12 py-5 sm:py-7 rounded-xl sm:rounded-2xl bg-gradient-to-r from-primary via-primary to-amber-500 text-primary-foreground font-bold text-base sm:text-lg lg:text-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-primary/40 overflow-hidden">
              <span className="relative z-10 flex items-center gap-2 sm:gap-3">
                <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
                Start Free Trial
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            </Button>
            
            <p className="text-muted-foreground/70 text-xs sm:text-sm mt-4">
              No credit card required • Cancel anytime
            </p>

            {/* Stats */}
            <div className="flex flex-wrap justify-center gap-4 sm:gap-8 mt-8 sm:mt-10">
              {[
                { value: '50K+', label: 'Movies' },
                { value: '10K+', label: 'Shows' },
                { value: '4K', label: 'Ultra HD' },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-2xl sm:text-3xl font-bold text-foreground">{stat.value}</div>
                  <div className="text-muted-foreground text-xs sm:text-sm">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce opacity-60">
          <div className="w-px h-8 bg-gradient-to-b from-muted-foreground to-transparent" />
        </div>
      </section>

      {/* Features with Movie Cards */}
      <section className="py-12 sm:py-16 lg:py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-card/30 to-background" />
        
        <div className="relative container mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 sm:mb-14">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display text-foreground mb-3">
              Why Go <span className="text-gradient-amber">Premium</span>?
            </h2>
          </div>

          {/* Feature cards with movie previews */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 max-w-5xl mx-auto">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="group relative rounded-xl sm:rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 overflow-hidden hover:border-primary/30 transition-all duration-500 hover:-translate-y-1"
              >
                {/* Movie preview background */}
                {heroMovies[index]?.backdrop_path && (
                  <div className="absolute inset-0">
                    <img 
                      src={getImageUrl(heroMovies[index].backdrop_path, 'w780')} 
                      alt=""
                      className="w-full h-full object-cover opacity-20 group-hover:opacity-30 group-hover:scale-110 transition-all duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/90 to-card/60" />
                  </div>
                )}
                
                <div className="relative p-4 sm:p-6">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-3 sm:mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <h3 className="text-foreground font-bold text-sm sm:text-base lg:text-lg mb-1 sm:mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Movie Showcase Strip */}
      <section className="py-8 sm:py-12 overflow-hidden">
        <div className="relative">
          {/* Scrolling movie posters */}
          <div className="flex gap-3 sm:gap-4 animate-scroll">
            {[...floatingPosters, ...floatingPosters].map((movie, index) => (
              <div 
                key={`${movie.id}-${index}`}
                className="flex-shrink-0 w-28 sm:w-36 lg:w-44 rounded-xl overflow-hidden shadow-xl border border-white/10 hover:scale-105 hover:border-primary/50 transition-all duration-300"
              >
              {movie.poster_path && (
                <img 
                  src={getImageUrl(movie.poster_path, 'w500')} 
                  alt={movie.title || movie.name}
                  className="w-full h-auto"
                />
              )}
              </div>
            ))}
          </div>
          
          {/* Fade edges */}
          <div className="absolute inset-y-0 left-0 w-20 sm:w-32 bg-gradient-to-r from-background to-transparent pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-20 sm:w-32 bg-gradient-to-l from-background to-transparent pointer-events-none" />
        </div>
      </section>
      
      {/* Pricing Section */}
      <section className="py-12 sm:py-16 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display text-foreground mb-3 sm:mb-4">
              Choose Your Plan
            </h2>
            
            {/* Billing toggle */}
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-card border border-border/50">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${
                  billingCycle === 'monthly'
                    ? 'bg-primary text-primary-foreground shadow-lg'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingCycle('yearly')}
                className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 flex items-center gap-1.5 sm:gap-2 ${
                  billingCycle === 'yearly'
                    ? 'bg-primary text-primary-foreground shadow-lg'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Yearly
                <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 text-[10px] sm:text-xs font-bold">
                  SAVE 17%
                </span>
              </button>
            </div>
          </div>
          
          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 max-w-5xl mx-auto">
            {plans.map((plan, planIndex) => (
              <div
                key={plan.name}
                className={`group relative rounded-2xl sm:rounded-3xl transition-all duration-500 overflow-hidden ${
                  plan.popular
                    ? 'bg-gradient-to-b from-primary/20 via-card to-card border-2 border-primary/50 shadow-2xl shadow-primary/20 md:scale-105 z-10'
                    : 'bg-card border border-border/50 hover:border-primary/30'
                }`}
              >
                {/* Movie backdrop for popular plan */}
                {plan.popular && heroMovies[1]?.backdrop_path && (
                  <div className="absolute inset-0">
                    <img 
                      src={getImageUrl(heroMovies[1].backdrop_path, 'w780')} 
                      alt=""
                      className="w-full h-full object-cover opacity-10"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-card/80 via-card/95 to-card" />
                  </div>
                )}

                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 sm:px-5 py-1.5 rounded-full bg-gradient-to-r from-primary to-amber-500 text-primary-foreground text-[10px] sm:text-xs font-bold tracking-wider shadow-lg whitespace-nowrap">
                    ⭐ MOST POPULAR
                  </div>
                )}
                
                <div className="relative p-5 sm:p-6 lg:p-8">
                  {/* Plan header */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${plan.color} flex items-center justify-center shadow-lg`}>
                      <plan.icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-foreground font-bold text-lg sm:text-xl">{plan.name}</h3>
                      <p className="text-muted-foreground text-xs sm:text-sm">{plan.description}</p>
                    </div>
                  </div>
                  
                  {/* Price */}
                  <div className="flex items-baseline gap-1 mb-5 sm:mb-6">
                    <span className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">${getPrice(plan.price)}</span>
                    <span className="text-muted-foreground text-sm">/{billingCycle === 'yearly' ? 'yr' : 'mo'}</span>
                  </div>
                  
                  {/* Features */}
                  <ul className="space-y-2.5 sm:space-y-3 mb-5 sm:mb-6">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2.5 sm:gap-3">
                        <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                          plan.popular ? 'bg-primary/20' : 'bg-muted'
                        }`}>
                          <Check className={`w-2.5 h-2.5 sm:w-3 sm:h-3 ${plan.popular ? 'text-primary' : 'text-muted-foreground'}`} />
                        </div>
                        <span className="text-foreground/90 text-sm">{feature}</span>
                      </li>
                    ))}
                    {plan.notIncluded.map((feature) => (
                      <li key={feature} className="flex items-center gap-2.5 sm:gap-3 opacity-50">
                        <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center flex-shrink-0 bg-muted/50">
                          <X className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-muted-foreground" />
                        </div>
                        <span className="text-muted-foreground text-sm line-through">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  {/* CTA */}
                  <Button
                    className={`w-full py-4 sm:py-5 rounded-xl font-bold text-sm sm:text-base transition-all duration-300 hover:scale-[1.02] ${
                      plan.popular
                        ? 'bg-gradient-to-r from-primary to-amber-500 text-primary-foreground hover:shadow-xl hover:shadow-primary/30'
                        : 'bg-foreground/10 text-foreground border border-foreground/20 hover:bg-foreground/20'
                    }`}
                  >
                    Get {plan.name}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Device Strip */}
      <section className="py-8 sm:py-12 bg-gradient-to-b from-transparent via-card/50 to-transparent">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-6 sm:mb-8">
            <h3 className="text-lg sm:text-xl lg:text-2xl font-display text-foreground">
              Watch Anywhere
            </h3>
          </div>
          
          <div className="flex justify-center gap-6 sm:gap-10 lg:gap-16">
            {devices.map((device) => (
              <div
                key={device.name}
                className="group flex flex-col items-center gap-2"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-xl sm:rounded-2xl bg-card border border-border/50 flex items-center justify-center group-hover:border-primary/30 group-hover:scale-110 transition-all duration-300">
                  <device.icon className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <span className="text-[10px] sm:text-xs text-muted-foreground group-hover:text-foreground transition-colors">{device.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* FAQ Section */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8 sm:mb-10">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display text-foreground mb-2">
                Questions?
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base">We've got answers</p>
            </div>
            
            <div className="space-y-3 sm:space-y-4">
              {faqs.map((faq, index) => (
                <div
                  key={index}
                  className="rounded-xl sm:rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="w-full px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between text-left hover:bg-muted/20 transition-colors"
                  >
                    <span className="text-foreground font-medium text-sm sm:text-base pr-4">{faq.question}</span>
                    <ChevronRight className={`w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground transition-transform duration-300 flex-shrink-0 ${
                      openFaq === index ? 'rotate-90' : ''
                    }`} />
                  </button>
                  <div className={`grid transition-all duration-300 ${
                    openFaq === index ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}>
                    <div className="overflow-hidden">
                      <p className="px-4 sm:px-6 pb-4 sm:pb-5 text-muted-foreground text-sm leading-relaxed">{faq.answer}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      
      {/* Final CTA with Movie Backdrop */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl">
            {/* Movie backdrop */}
            {heroMovies[2]?.backdrop_path && (
              <div className="absolute inset-0">
                <img 
                  src={getImageUrl(heroMovies[2].backdrop_path, 'original')} 
                  alt=""
                  className="w-full h-full object-cover opacity-40"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/80" />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/50" />
              </div>
            )}
            
            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-primary/10 to-purple-500/20" />
            
            <div className="relative p-6 sm:p-10 lg:p-16 text-center">
              <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-primary/20 border border-primary/30 mb-4 sm:mb-6 backdrop-blur-sm">
                <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary" />
                <span className="text-primary text-xs sm:text-sm font-bold tracking-wider">LIMITED TIME</span>
              </div>
              
              <h2 className="text-2xl sm:text-3xl lg:text-5xl font-display text-foreground mb-3 sm:mb-4 leading-tight">
                Start Streaming <span className="text-gradient-amber">Free</span>
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base lg:text-lg max-w-md mx-auto mb-6 sm:mb-8">
                30 days premium access. No credit card. No commitment.
              </p>
              
              <Button className="group relative px-8 sm:px-12 py-5 sm:py-7 rounded-xl sm:rounded-2xl bg-gradient-to-r from-primary via-primary to-amber-500 text-primary-foreground font-bold text-base sm:text-lg lg:text-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-primary/40 overflow-hidden">
                <span className="relative z-10 flex items-center gap-2 sm:gap-3">
                  <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
                  Start Free Trial
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              </Button>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer spacer */}
      <div className="h-12 sm:h-16" />

      {/* Custom CSS for animations */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(var(--rotate, 0deg)); }
          50% { transform: translateY(-20px) rotate(var(--rotate, 0deg)); }
        }
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-scroll {
          animation: scroll 30s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default Premium;
