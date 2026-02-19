import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, Bell, ChevronDown } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ProfileDropdown } from './ProfileDropdown';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearchSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
    }
  }, [searchQuery, navigate]);

  const navLinks = [
    { label: 'Home', href: '/browse' },
    { label: 'TV Shows', href: '/tv-shows' },
    { label: 'Movies', href: '/movies' },
    { label: 'New & Popular', href: '/popular' },
    { label: 'My List', href: '/my-list' },
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-[#0f0f0f]/95 backdrop-blur-md border-b border-white/[0.08]' 
          : 'bg-gradient-to-b from-black/80 via-black/40 to-transparent'
      }`}
    >
      <div className="flex items-center justify-between px-4 md:px-12 lg:px-16 h-16">
        {/* Left Section - Logo + Nav */}
        <div className="flex items-center gap-8">
          <Link to="/browse" className="flex-shrink-0">
            <h1 className="text-2xl md:text-3xl font-bold text-[#e50914] tracking-wider hover:opacity-90 transition-opacity">
              BINGEWATCH
            </h1>
          </Link>

          <div className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className="text-sm text-white/80 hover:text-white transition-colors duration-200 font-medium"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="lg:hidden relative group">
            <button className="flex items-center gap-1 text-white text-sm font-medium py-2">
              Browse
              <ChevronDown size={16} className="group-hover:rotate-180 transition-transform" />
            </button>
            
            <div className="absolute top-full left-0 mt-1 w-48 bg-[#0f0f0f]/95 backdrop-blur-md border border-white/[0.08] rounded-md shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 py-2">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  className="block px-4 py-2 text-sm text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right Section - Search + Notifications + Profile */}
        <div className="flex items-center gap-4 md:gap-6">
          <form onSubmit={handleSearchSubmit} className="hidden md:block">
            <div className={`flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 transition-all duration-300 ${
              isSearchOpen ? 'w-64' : 'w-10 hover:w-64'
            }`}>
              <Search size={18} className="text-white flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search titles..."
                className={`bg-transparent border-none outline-none text-sm text-white placeholder-white/50 transition-all ${
                  isSearchOpen ? 'w-full opacity-100' : 'w-0 opacity-0'
                }`}
                onFocus={() => setIsSearchOpen(true)}
                onBlur={() => !searchQuery && setIsSearchOpen(false)}
              />
            </div>
          </form>

          <button 
            className="md:hidden p-2 hover:bg-white/10 rounded-full transition-colors"
            aria-label="Search"
            onClick={() => navigate('/search')}
          >
            <Search size={20} className="text-white" />
          </button>

          <button 
            className="relative p-2 hover:bg-white/10 rounded-full transition-colors"
            aria-label="Notifications"
          >
            <Bell size={20} className="text-white" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-[#e50914] rounded-full" />
          </button>

          <ProfileDropdown />
        </div>
      </div>
    </motion.nav>
  );
}
