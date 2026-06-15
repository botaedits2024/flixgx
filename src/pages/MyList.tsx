import { useNavigate } from 'react-router-dom';
import { Play, X, Film, Tv } from 'lucide-react';
import Navbar from '@/components/Navbar';
import SEO from '@/components/SEO';
import { useWatchlist } from '@/hooks/useWatchlist';
import { getImageUrl } from '@/lib/tmdb';
import { toast } from 'sonner';

const MyList = () => {
  const navigate = useNavigate();
  const { watchlist, removeFromWatchlist } = useWatchlist();

  const sortedWatchlist = [...watchlist].sort((a, b) => b.addedAt - a.addedAt);
  const movies = sortedWatchlist.filter(item => item.type === 'movie');
  const tvShows = sortedWatchlist.filter(item => item.type === 'tv');

  const handleClick = (id: number, type: 'movie' | 'tv') => {
    if (type === 'tv') {
      navigate(`/tv/${id}`);
    } else {
      navigate(`/movie/${id}`);
    }
  };

  const handleRemove = (e: React.MouseEvent, id: number, type: 'movie' | 'tv', title: string) => {
    e.stopPropagation();
    removeFromWatchlist(id, type);
    toast.info(`Removed "${title}" from your list`);
  };

  return (
    <div className="min-h-screen bg-zinc-900">
      <SEO
        title="My Watchlist - Saved Movies & TV Shows"
        description={`Your personal watchlist on StreamFlix. ${watchlist.length} ${watchlist.length === 1 ? 'title' : 'titles'} saved. Keep track of movies and TV shows you want to watch.`}
        keywords={['watchlist', 'my list', 'saved', 'movies', 'TV shows', 'watch later']}
        noIndex={true}
      />
      <Navbar />
      
      {/* Hero Header */}
      <div className="pt-24 pb-8 px-8">
        <div className="container mx-auto">
          <h1 className="text-4xl md:text-5xl font-display tracking-wider text-white uppercase">My List</h1>
          <p className="text-white/50 mt-2 font-body">
            {watchlist.length} {watchlist.length === 1 ? 'item' : 'items'} saved
          </p>
        </div>
      </div>

      <div className="container mx-auto px-8 pb-16">
        {watchlist.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-6">
              <Film className="w-10 h-10 text-white/30" />
            </div>
            <h2 className="text-xl font-display tracking-wide text-white uppercase mb-2">Your list is empty</h2>
            <p className="text-white/50 font-body max-w-md">
              Start adding movies and TV shows to your watchlist to keep track of what you want to watch.
            </p>
            <button
              onClick={() => navigate('/')}
              className="mt-6 px-6 py-3 bg-primary text-primary-foreground rounded-full font-semibold hover:bg-primary/90 transition-colors"
            >
              Browse Content
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Movies Section */}
            {movies.length > 0 && (
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <Film className="w-5 h-5 text-primary" />
                  <h2 className="text-2xl font-display tracking-wider text-white uppercase">Movies</h2>
                  <span className="text-white/40 text-sm font-body">({movies.length})</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {movies.map((item) => (
                    <div
                      key={`movie-${item.id}`}
                      className="group cursor-pointer relative"
                      onClick={() => handleClick(item.id, item.type)}
                    >
                      <div className="aspect-[2/3] rounded-lg overflow-hidden relative bg-zinc-800">
                        <img
                          src={getImageUrl(item.poster_path)}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300" />
                        
                        {/* Hover Play Button */}
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                            <Play className="w-5 h-5 text-black ml-0.5" fill="currentColor" />
                          </div>
                        </div>

                        {/* Remove Button */}
                        <button
                          onClick={(e) => handleRemove(e, item.id, item.type, item.title)}
                          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 flex items-center justify-center text-white/60 hover:text-white hover:bg-red-500/80 opacity-0 group-hover:opacity-100 transition-all duration-300"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <h3 className="mt-3 text-title-gold font-title text-sm font-bold italic line-clamp-2 uppercase tracking-wide">
                        {item.title}
                      </h3>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* TV Shows Section */}
            {tvShows.length > 0 && (
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <Tv className="w-5 h-5 text-primary" />
                  <h2 className="text-2xl font-display tracking-wider text-white uppercase">TV Shows</h2>
                  <span className="text-white/40 text-sm font-body">({tvShows.length})</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                  {tvShows.map((item) => (
                    <div
                      key={`tv-${item.id}`}
                      className="group cursor-pointer relative"
                      onClick={() => handleClick(item.id, item.type)}
                    >
                      <div className="aspect-[2/3] rounded-lg overflow-hidden relative bg-zinc-800">
                        <img
                          src={getImageUrl(item.poster_path)}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300" />
                        
                        {/* Hover Play Button */}
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                            <Play className="w-5 h-5 text-black ml-0.5" fill="currentColor" />
                          </div>
                        </div>

                        {/* Remove Button */}
                        <button
                          onClick={(e) => handleRemove(e, item.id, item.type, item.title)}
                          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 flex items-center justify-center text-white/60 hover:text-white hover:bg-red-500/80 opacity-0 group-hover:opacity-100 transition-all duration-300"
                        >
                          <X className="w-4 h-4" />
                        </button>

                        {/* TV Badge */}
                        <div className="absolute top-2 left-2 px-2 py-0.5 bg-primary/80 rounded text-[10px] font-bold text-primary-foreground">
                          SERIES
                        </div>
                      </div>
                      <h3 className="mt-3 text-title-gold font-title text-sm font-bold italic line-clamp-2 uppercase tracking-wide">
                        {item.title}
                      </h3>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyList;