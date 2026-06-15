import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Menu, X, Sparkles } from 'lucide-react';
import SearchModal from './SearchModal';
import ThemeToggle from './ThemeToggle';

const Navbar = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  
  const menuItems = [
    { label: 'Home', path: '/' },
    { label: 'Categories', path: '/categories' },
    { label: 'My List', path: '/my-list' },
    { label: 'About', path: '/about' }
  ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => { setMobileMenuOpen(false); }, [location.pathname]);

  return (
    <>
      <nav aria-label="Main navigation" className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 navbar-glass ${
        scrolled || mobileMenuOpen ? 'navbar-scrolled' : 'navbar-transparent'
      }`}>
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <Link to="/" className="flex items-center gap-2 sm:gap-3 group">
              <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:shadow-amber-500/40 group-hover:scale-105 transition-all duration-300">
                <span className="text-black font-bold text-base sm:text-lg">S</span>
                <div className="absolute inset-0 rounded-lg sm:rounded-xl bg-gradient-to-br from-white/20 to-transparent" />
              </div>
              <div className="flex flex-col">
                <span className="text-white font-display text-base sm:text-lg tracking-[0.15em] sm:tracking-[0.2em] leading-none">STREAMFLIX</span>
                <span className="text-amber-400/60 text-[8px] sm:text-[9px] font-medium tracking-widest hidden xs:block">PREMIUM STREAMING</span>
              </div>
            </Link>

            <div className="hidden md:flex items-center">
              <div className="flex items-center gap-1 p-1 rounded-full bg-white/5 backdrop-blur-sm border border-white/10">
                {menuItems.map(item => (
                  <Link 
                    key={item.path} 
                    to={item.path} 
                    className={`relative px-4 sm:px-5 py-1.5 sm:py-2 text-sm font-medium tracking-wide transition-all duration-300 rounded-full ${
                      location.pathname === item.path 
                        ? 'text-black bg-gradient-to-r from-amber-400 to-yellow-500 shadow-lg shadow-amber-500/20' 
                        : 'text-white/70 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button 
                onClick={() => setSearchOpen(true)} 
                className="relative p-2 sm:p-2.5 rounded-full bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 hover:border-white/20 hover:scale-110 transition-all duration-300 group"
              >
                <Search className="w-4 h-4 sm:w-5 sm:h-5 group-hover:rotate-12 transition-transform duration-300" />
              </button>
              
              <div className="hidden sm:flex items-center gap-2">
                <ThemeToggle />
              </div>

              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-full bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-all duration-300"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
        
        <div className={`md:hidden overflow-hidden transition-all duration-300 ${mobileMenuOpen ? 'max-h-60' : 'max-h-0'}`}>
          <div className="container mx-auto px-4 pb-4">
            <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
              {menuItems.map(item => (
                <Link 
                  key={item.path} 
                  to={item.path} 
                  className={`px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
                    location.pathname === item.path 
                      ? 'text-black bg-gradient-to-r from-amber-400 to-yellow-500' 
                      : 'text-white/70 hover:text-white bg-white/5 hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <button className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-400/10 to-yellow-500/10 border border-amber-400/30 text-amber-400 text-sm font-medium">
                <Sparkles className="w-4 h-4" />
                <span>Upgrade to Premium</span>
              </button>
            </div>
          </div>
        </div>
        
        <div className={`absolute bottom-0 left-0 right-0 h-px transition-opacity duration-500 ${scrolled && !mobileMenuOpen ? 'opacity-100' : 'opacity-0'}`}>
          <div className="h-full bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
        </div>
      </nav>
      
      <SearchModal open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
};

export default Navbar;
