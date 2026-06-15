import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import SEO, { generateBreadcrumbSchema } from '@/components/SEO';
import { Film, Tv, Globe, Shield, Zap, Users, Play, Star, Award, Headphones, Monitor, Smartphone, Download, Heart, ChevronRight, Sparkles } from 'lucide-react';

const stats = [
  { label: 'Movies & Shows', value: '50,000+', icon: Film },
  { label: 'Active Subscribers', value: '10M+', icon: Users },
  { label: 'Countries Available', value: '190+', icon: Globe },
  { label: 'Awards Won', value: '35+', icon: Award },
];

const features = [
  {
    icon: Monitor,
    title: '4K Ultra HD & HDR',
    description: 'Experience breathtaking visuals with support for 4K resolution, HDR10, and Dolby Vision on compatible devices.',
  },
  {
    icon: Headphones,
    title: 'Dolby Atmos Sound',
    description: 'Immerse yourself in spatial audio that places you at the center of the action with Dolby Atmos surround sound.',
  },
  {
    icon: Download,
    title: 'Offline Downloads',
    description: 'Download your favorite movies and shows to watch anywhere, anytime — even without an internet connection.',
  },
  {
    icon: Shield,
    title: 'Ad-Free Streaming',
    description: 'Enjoy uninterrupted entertainment with zero ads. Every plan is 100% ad-free so you never miss a moment.',
  },
  {
    icon: Smartphone,
    title: 'Multi-Device Support',
    description: 'Watch on your phone, tablet, laptop, smart TV, or gaming console. Your progress syncs across all devices seamlessly.',
  },
  {
    icon: Zap,
    title: 'Lightning-Fast Streaming',
    description: 'Our adaptive bitrate technology delivers buffer-free streaming, automatically adjusting to your connection speed.',
  },
];

const timeline = [
  { year: '2019', event: 'StreamFlix founded with a mission to democratize premium entertainment.' },
  { year: '2020', event: 'Launched in 12 countries with 5,000 titles and 1M subscribers in the first year.' },
  { year: '2021', event: 'Expanded to 90+ countries. Introduced 4K HDR and Dolby Atmos support.' },
  { year: '2022', event: 'Reached 5M subscribers. Won "Best Streaming Platform" at the Digital Media Awards.' },
  { year: '2023', event: 'Launched original content studio producing exclusive films and series.' },
  { year: '2024', event: 'Available in 190+ countries with 50,000+ titles and 10M+ active subscribers.' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  }),
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const About = () => {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: typeof window !== 'undefined' ? window.location.origin : '' },
    { name: 'About', url: typeof window !== 'undefined' ? window.location.href : '' },
  ]);

  return (
    <main className="min-h-screen bg-background overflow-hidden">
      <SEO
        title="About StreamFlix - Our Story & Mission"
        description="Learn about StreamFlix, the premium streaming platform delivering 50,000+ movies and TV shows in 4K HDR to 10M+ subscribers across 190+ countries."
        keywords={['about StreamFlix', 'streaming platform', 'company story', 'mission', '4K streaming', 'entertainment']}
        structuredData={[
          breadcrumbSchema,
          {
            '@type': 'AboutPage',
            name: 'About StreamFlix',
            description: 'Learn about StreamFlix, the premium streaming platform.',
            mainEntity: {
              '@type': 'Organization',
              name: 'StreamFlix',
              foundingDate: '2019',
              description: 'StreamFlix is a premium streaming platform offering 50,000+ movies and TV shows in stunning 4K HDR quality with Dolby Atmos sound to over 10 million subscribers worldwide.',
              numberOfEmployees: { '@type': 'QuantitativeValue', value: 500 },
              areaServed: { '@type': 'Place', name: 'Worldwide' },
            },
          },
        ]}
      />
      <Navbar />

      {/* Hero */}
      <section className="relative pt-28 sm:pt-40 pb-20 sm:pb-32">
        {/* Animated background orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-primary/8 rounded-full blur-[120px] animate-float" />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] animate-float" style={{ animationDelay: '1.5s' }} />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
        </div>

        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass mb-8"
          >
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-primary text-sm font-semibold tracking-widest uppercase">Our Story</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display text-foreground tracking-wide leading-[1.1] mb-7"
          >
            ENTERTAINMENT
            <br />
            WITHOUT{' '}
            <span className="text-primary relative">
              LIMITS
              <motion.span
                className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-primary/0 via-primary to-primary/0 rounded-full"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: 0.6 }}
              />
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-muted-foreground text-base sm:text-lg lg:text-xl max-w-2xl mx-auto leading-relaxed mb-14"
          >
            StreamFlix was built on a simple belief: everyone deserves access to world-class entertainment.
            We combine cutting-edge technology with an unrivaled content library.
          </motion.p>

          {/* Stats */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 max-w-4xl mx-auto"
          >
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                variants={fadeUp}
                custom={i}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="relative p-5 sm:p-7 rounded-2xl glass-card group cursor-default"
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors duration-300">
                    <stat.icon className="w-5 h-5 text-primary" />
                  </div>
                  <p className="text-2xl sm:text-3xl font-display text-foreground tracking-wide">{stat.value}</p>
                  <p className="text-muted-foreground text-xs sm:text-sm mt-1.5">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20 sm:py-32 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-card/30 to-transparent" />
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="text-primary text-sm font-semibold tracking-widest uppercase mb-4 block">Our Mission</span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-foreground tracking-wide mb-8 leading-[1.1]">
                TRANSFORMING HOW THE WORLD{' '}
                <span className="text-primary">EXPERIENCES</span>{' '}
                ENTERTAINMENT
              </h2>
              <div className="space-y-5 text-muted-foreground leading-relaxed">
                <p>
                  We believe great stories have the power to inspire, connect, and move people — and that everyone should have access to them.
                </p>
                <p>
                  That's why we've invested in building the most advanced streaming infrastructure on the planet. From our proprietary adaptive bitrate technology to our partnerships with Dolby for Atmos spatial audio and Vision HDR.
                </p>
                <p>
                  We work directly with studios, independent filmmakers, and content creators worldwide to bring you a diverse library spanning every genre, language, and culture.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              <div className="aspect-[4/3] rounded-3xl glass-card overflow-hidden relative group">
                {/* Decorative grid */}
                <div className="absolute inset-0 bg-[linear-gradient(hsl(var(--primary)/0.03)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--primary)/0.03)_1px,transparent_1px)] bg-[size:40px_40px]" />
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
                
                <div className="relative h-full flex flex-col items-center justify-center p-10 text-center">
                  <motion.div
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-6"
                  >
                    <Play className="w-8 h-8 text-primary fill-primary/30" />
                  </motion.div>
                  <p className="text-foreground font-display text-2xl tracking-wide mb-2">50,000+ TITLES</p>
                  <p className="text-muted-foreground text-sm">Movies, series, documentaries & more</p>
                  
                  {/* Floating badges */}
                  <div className="absolute top-6 right-6 px-3 py-1.5 rounded-full glass text-xs text-primary font-medium">
                    4K HDR
                  </div>
                  <div className="absolute bottom-6 left-6 px-3 py-1.5 rounded-full glass text-xs text-primary font-medium">
                    Dolby Atmos
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 sm:py-32 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/[0.02] to-transparent" />
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-widest uppercase mb-4 block">Why StreamFlix</span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-foreground tracking-wide mb-5">
              BUILT FOR <span className="text-primary">PERFECTION</span>
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              We obsess over every detail so you can focus on what matters — enjoying incredible content.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6"
          >
            {features.map((feature, i) => (
              <motion.article
                key={feature.title}
                variants={fadeUp}
                custom={i}
                whileHover={{ y: -6, transition: { duration: 0.25 } }}
                className="relative p-7 sm:p-8 rounded-2xl glass-card group cursor-default overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                
                <div className="relative">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/20 group-hover:border-primary/20 transition-all duration-300">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-foreground font-semibold text-lg mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20 sm:py-32 relative">
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-widest uppercase mb-4 block">Our Journey</span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-foreground tracking-wide mb-5">
              FROM STARTUP TO <span className="text-primary">GLOBAL PLATFORM</span>
            </h2>
          </motion.div>

          <div className="max-w-3xl mx-auto">
            {timeline.map((item, index) => (
              <motion.div
                key={item.year}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                className="relative flex gap-6 sm:gap-8 pb-12 last:pb-0 group"
              >
                {/* Vertical line */}
                {index < timeline.length - 1 && (
                  <div className="absolute left-[23px] top-14 bottom-0 w-px bg-gradient-to-b from-primary/30 to-border/20" />
                )}
                {/* Dot */}
                <div className="relative z-10 flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center group-hover:bg-primary/20 group-hover:border-primary/40 transition-all duration-300">
                  <Star className="w-4 h-4 text-primary fill-primary/50" />
                </div>
                {/* Content */}
                <div className="pt-2.5">
                  <span className="text-primary font-display text-xl tracking-wider">{item.year}</span>
                  <p className="text-muted-foreground text-sm sm:text-base mt-1.5 leading-relaxed">{item.event}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden rounded-3xl glass-card p-10 sm:p-14 lg:p-20 text-center"
          >
            {/* Decorative elements */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
            <div className="absolute -top-32 -right-32 w-96 h-96 bg-primary/8 rounded-full blur-[100px]" />
            <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-primary/5 rounded-full blur-[80px]" />

            <div className="relative">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-foreground tracking-wide mb-5 leading-[1.1]">
                  READY TO START{' '}
                  <span className="text-primary">STREAMING</span>?
                </h2>
                <p className="text-muted-foreground max-w-lg mx-auto mb-10">
                  Join millions of viewers and start your free 30-day trial today. No commitments, cancel anytime.
                </p>
              </motion.div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  to="/premium"
                  className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-primary text-primary-foreground font-bold transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-primary/25 group"
                >
                  <Play className="w-5 h-5 fill-current" />
                  Start Free Trial
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
                <Link
                  to="/categories"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-xl glass font-semibold text-foreground transition-all duration-300 hover:scale-105"
                >
                  Browse Content
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
};

export default About;
