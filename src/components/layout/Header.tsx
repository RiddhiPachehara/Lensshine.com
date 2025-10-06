import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Menu, ShoppingCart, User, Heart, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTheme } from '@/hooks/useTheme';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

const Header = () => {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const navItems = [
    { label: '🏠 Home', href: '/' },
    { label: '@699', href: '/shop?category=voyage' },
    { label: '💥 Bomb Frames', href: '/shop?category=eyejack' },
  ];

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
      className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-2 h-14">
        {/* Mobile Menu */}
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="text-foreground hover:text-brand-primary md:hidden"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80">
            <SheetHeader>
              <SheetTitle className="text-brand-primary">Lensshine Menu</SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-4 mt-6">
              {navItems.map((item, index) => (
                <Link
                  key={index}
                  to={item.href}
                  className="text-foreground hover:text-brand-primary transition-colors py-2"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </SheetContent>
        </Sheet>

        {/* Free Lens CTA */}
        <Button 
          onClick={() => navigate('/shop?filter=free-lens')}
          className="btn-neon text-xs px-3 py-1 rounded-full shock-pulse hidden sm:block"
        >
          🎯 Free Lens
        </Button>

   <Link to="/" className="flex items-center space-x-2">
  {/* Logo */}
  <motion.img
    src="/Logo Img2.png"
    alt="Lensshine Logo"
    className="h-10 w-10 block dark:hidden" // show in light mode
    whileHover={{ scale: 1.1 }}
  />
  <motion.img
    src="/apple-touch-icon.png"
    alt="Lensshine Logo"
    className="h-10 w-10 hidden dark:block" // show in dark mode
    whileHover={{ scale: 1.1 }}
  />

  {/* Text */}
  <motion.span
    whileHover={{ scale: 1.05 }}
    className="text-xl font-bold cursor-pointer text-black dark:text-white"
  >
    Lensshine
  </motion.span>
</Link>


        {/* Right Icons */}
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleTheme}
            className="text-foreground hover:text-brand-primary"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate('/account')}
            className="text-foreground hover:text-brand-primary"
          >
            <Heart className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate('/account')}
            className="text-foreground hover:text-brand-primary"
          >
            <User className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate('/cart')}
            className="text-foreground hover:text-brand-primary relative"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="absolute -top-1 -right-1 bg-sky-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
              2
            </span>
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-4 pb-3">
        <div className="relative">
          <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 transition-colors ${
            isSearchFocused ? 'text-brand-primary' : 'text-muted-foreground'
          }`} />
          <Input
            placeholder="Search products..."
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            className={`pl-10 transition-all ${
              isSearchFocused 
                ? 'border-brand-primary ring-2 ring-brand-primary/20' 
                : 'bg-muted/50 border-border/50'
            }`}
          />
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden flex items-center justify-around gap-2 px-4 pb-3 text-sm">
        {navItems.map((item, index) => (
          <Link key={index} to={item.href} className="flex-1">
            <Button 
              variant="ghost" 
              className="w-full text-foreground hover:text-brand-primary transition-colors text-xs"
            >
              {item.label}
            </Button>
          </Link>
        ))}
      </div>

      {/* Navigation Tabs - Desktop */}
      <div className="hidden md:flex items-center justify-center gap-8 px-4 pb-3 text-sm">
        {navItems.map((item, index) => (
          <Link key={index} to={item.href}>
            <Button 
              variant="ghost" 
              className="text-foreground hover:text-brand-primary transition-colors"
            >
              {item.label}
            </Button>
          </Link>
        ))}
      </div>
    </motion.header>
  );
};

export default Header;
