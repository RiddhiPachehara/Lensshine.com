import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Menu, ShoppingCart, User, Heart, Sun, Moon, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTheme } from '@/hooks/useTheme';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from '@/components/ui/sheet';

import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const Header = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { theme, toggleTheme } = useTheme();
  const { user, profile, openAuthModal } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { label: "Men's Eyewear", href: '/shop?audience=men' },
    { label: "Women's Eyewear", href: '/shop?audience=women' },
    { label: "Kids' Eyewear", href: '/shop?audience=kids' },
  ];

  const drawerExtraLinks = [
    { label: 'Shop All Eyewear', href: '/shop' },
    { label: 'Free Lens Offer', href: '/shop?filter=free-lens' },
    { label: 'Upload Prescription', href: '/prescription-upload' },
    { label: 'My Account', href: '/account' },
  ];

  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || '';

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (isSearchOpen) {
      const timer = setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
  }, [isSearchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchValue.trim();
    setIsSearchOpen(false);
    if (trimmed) {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
  };

  const isActiveNav = (href: string) => {
    if (href === '/') return location.pathname === '/' && !location.search;
    return `${location.pathname}${location.search}` === href;
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 border-b ${isScrolled
          ? 'bg-background/95 backdrop-blur-md border-border shadow-sm'
          : 'bg-background border-border/80'
        }`}
    >
      {/* Primary Compact Single Row */}
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 px-3 sm:px-5 lg:px-8 h-[52px] md:h-[58px]">
        {/* Left: Hamburger Menu + Brand Logo */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 shrink-0">
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 sm:h-9 sm:w-9 rounded-full text-foreground hover:text-primary hover:bg-accent/60 shrink-0"
                aria-label="Open menu"
              >
                <Menu className="h-[18px] w-[18px]" strokeWidth={1.65} />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-[290px] sm:w-[320px] bg-background border-r border-border flex flex-col p-0"
            >
              <SheetHeader className="px-6 py-5 border-b border-border text-left">
                <SheetTitle className="flex items-center">
                  <img
                    src="/images/favicon.png"
                    alt="Lensshine Logo"
                    className="h-7 w-auto object-contain dark:invert"
                  />
                </SheetTitle>
                <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground pt-1 font-sans">
                  Fine Eyewear Atelier
                </p>
              </SheetHeader>

              <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-1">
                <p className="px-3 pb-2 text-[10px] uppercase tracking-[0.22em] text-muted-foreground font-medium">
                  Collections
                </p>
                {navItems.map((item) => (
                  <SheetClose asChild key={item.href}>
                    <Link
                      to={item.href}
                      className={`block px-3 py-2.5 rounded-md text-sm tracking-wide transition-colors ${isActiveNav(item.href)
                          ? 'bg-accent text-foreground font-medium border-l-2 border-primary'
                          : 'text-foreground/85 hover:bg-accent/60 hover:text-foreground'
                        }`}
                    >
                      {item.label}
                    </Link>
                  </SheetClose>
                ))}

                <div className="my-4 border-t border-border/70" />

                <p className="px-3 pb-2 text-[10px] uppercase tracking-[0.22em] text-muted-foreground font-medium">
                  Services
                </p>
                {drawerExtraLinks.map((item) => (
                  <SheetClose asChild key={item.href}>
                    <Link
                      to={item.href}
                      className="block px-3 py-2.5 rounded-md text-sm text-foreground/80 hover:bg-accent/60 hover:text-foreground transition-colors"
                    >
                      {item.label}
                    </Link>
                  </SheetClose>
                ))}
              </nav>

              <div className="p-5 border-t border-border bg-secondary/40">
                {!user ? (
                  <SheetClose asChild>
                    <Button
                      onClick={() => openAuthModal('signin')}
                      className="btn-neon w-full h-10 text-xs uppercase tracking-[0.14em] rounded-sm"
                    >
                      Sign In / Register
                    </Button>
                  </SheetClose>
                ) : (
                  <SheetClose asChild>
                    <Link
                      to="/account"
                      className="flex items-center gap-3 text-sm text-foreground hover:text-primary transition-colors"
                    >
                      <Avatar className="h-8 w-8 border border-primary/40">
                        <AvatarImage src={profile?.avatar_url || ''} alt={displayName} />
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs font-medium">
                          {(displayName || user.email || 'U').slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="font-medium truncate">{displayName}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
                      </div>
                    </Link>
                  </SheetClose>
                )}
              </div>
            </SheetContent>
          </Sheet>

          <Link
            to="/"
            className="flex items-center shrink-0 focus:outline-none"
            aria-label="Lensshine Home"
          >
            <img
              src="/images/favicon.png"
              alt="Lensshine"
              className="h-[22px] sm:h-[26px] md:h-[28px] w-auto max-w-[116px] sm:max-w-[138px] object-contain dark:invert transition-opacity hover:opacity-80"
            />
          </Link>
        </div>

        {/* Center: Compact Single-Row Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-7">
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={`relative py-1 text-[12px] lg:text-[13px] uppercase tracking-[0.14em] whitespace-nowrap transition-colors ${isActiveNav(item.href)
                  ? 'text-primary font-medium'
                  : 'text-foreground/80 hover:text-primary'
                }`}
            >
              {item.label}
              {isActiveNav(item.href) && (
                <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-primary" />
              )}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => navigate('/shop?filter=free-lens')}
            className="text-[11px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-sm border border-primary/50 text-primary hover:bg-primary hover:text-primary-foreground transition-colors whitespace-nowrap"
          >
            Free Lens
          </button>
        </nav>

        {/* Right: Balanced Utility Icons */}
        <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
          {/* Search Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsSearchOpen((prev) => !prev)}
            className={`h-8 w-8 sm:h-9 sm:w-9 rounded-full shrink-0 transition-colors ${isSearchOpen
                ? 'text-primary bg-accent/70'
                : 'text-foreground hover:text-primary hover:bg-accent/60'
              }`}
            aria-label={isSearchOpen ? 'Close search' : 'Search products'}
            title="Search"
          >
            {isSearchOpen ? (
              <X className="h-[17px] w-[17px]" strokeWidth={1.65} />
            ) : (
              <Search className="h-[17px] w-[17px]" strokeWidth={1.65} />
            )}
          </Button>

          {/* Theme Toggle (Mandatory) */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="h-8 w-8 sm:h-9 sm:w-9 rounded-full text-foreground hover:text-primary hover:bg-accent/60 shrink-0"
            aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            title={theme === 'light' ? 'Dark mode' : 'Light mode'}
          >
            {theme === 'light' ? (
              <Moon className="h-[17px] w-[17px]" strokeWidth={1.65} />
            ) : (
              <Sun className="h-[17px] w-[17px]" strokeWidth={1.65} />
            )}
          </Button>

          {/* Wishlist */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/account')}
            className="h-8 w-8 sm:h-9 sm:w-9 rounded-full text-foreground hover:text-primary hover:bg-accent/60 shrink-0"
            aria-label="Wishlist"
            title="Wishlist"
          >
            <Heart className="h-[17px] w-[17px]" strokeWidth={1.65} />
          </Button>

          {/* User Profile / Sign In */}
          {user ? (
            <button
              type="button"
              onClick={() => navigate('/account')}
              className="flex items-center justify-center h-8 w-8 sm:h-9 sm:w-9 rounded-full hover:bg-accent/60 transition-all shrink-0"
              title={`Account: ${displayName || user.email}`}
              aria-label="Account"
            >
              <Avatar className="h-6 w-6 border border-primary/50">
                <AvatarImage src={profile?.avatar_url || ''} alt={displayName} />
                <AvatarFallback className="bg-primary text-primary-foreground text-[10px] font-semibold">
                  {(displayName || user.email || 'U').slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </button>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/account')}
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-full text-foreground hover:text-primary hover:bg-accent/60 shrink-0"
              aria-label="Sign In"
              title="Sign In / Account"
            >
              <User className="h-[17px] w-[17px]" strokeWidth={1.65} />
            </Button>
          )}

          {/* Shopping Cart */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/cart')}
            className="h-8 w-8 sm:h-9 sm:w-9 rounded-full text-foreground hover:text-primary hover:bg-accent/60 relative shrink-0"
            aria-label="Shopping cart"
            title="Cart"
          >
            <ShoppingCart className="h-[17px] w-[17px]" strokeWidth={1.65} />
            {totalItems > 0 && (
              <span className="absolute top-0.5 right-0.5 bg-primary text-primary-foreground text-[10px] font-semibold rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center leading-none tabular-nums">
                {totalItems}
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Mobile Ultra-Slim Secondary Nav Strip (keeps Home, @699, Bomb Frames directly accessible) */}
      <nav className="md:hidden flex items-center justify-center gap-6 h-8 px-3 border-t border-border/60 bg-secondary/35">
        {navItems.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            className={`text-[11px] uppercase tracking-[0.13em] whitespace-nowrap transition-colors ${isActiveNav(item.href)
                ? 'text-primary font-semibold'
                : 'text-foreground/75 hover:text-primary'
              }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      {/* Transparent Antique-Gold Announcement Ticker */}
      <div
        role="region"
        aria-label="Lensshine highlights"
        className="announcement-ticker relative h-8 w-full overflow-hidden flex items-center border-t border-[#C7A46B]/20 bg-[#C7A46B]/[0.07] dark:bg-[#C7A46B]/[0.08]"
      >
        <div className="announcement-ticker-track items-center">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1}
              className="flex shrink-0 items-center whitespace-nowrap"
            >
              {[
                'Free Prescription Lenses',
                '5-Day Easy Exchange',
                'Secure Checkout',
                'Premium Quality Eyewear',
                'Carefully Curated Frames',
                'Shop Your Perfect Look',
                'Style Meets Comfort',
                'Trusted Shopping Experience',
              ].map((message, idx) => (
                <span
                  key={`${copy}-${idx}`}
                  className="inline-flex items-center text-[10.5px] sm:text-[11px] font-sans uppercase tracking-[0.18em] font-medium text-[#836028] dark:text-[#D4B882]"
                >
                  <span className="px-4 sm:px-5">{message}</span>
                  <span
                    aria-hidden="true"
                    className="text-[9px] text-[#B69354]/70 dark:text-[#C7A46B]/70 select-none"
                  >
                    ✦
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Expandable Compact Search Bar */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-border bg-card"
          >
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-2xl mx-auto flex items-center gap-2 px-3 sm:px-5 py-2.5"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  ref={searchInputRef}
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Search frames, sunglasses, collections..."
                  className="pl-9 h-9 text-sm bg-background border-border focus-visible:ring-1 focus-visible:ring-primary rounded-sm"
                />
              </div>
              <Button
                type="submit"
                size="sm"
                className="btn-neon h-9 px-4 text-xs uppercase tracking-[0.12em] rounded-sm shrink-0"
              >
                Search
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
