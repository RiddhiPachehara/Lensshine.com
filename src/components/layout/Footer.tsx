import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { MessageCircle, Instagram, Facebook, Send, HelpCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNavigate, Link } from 'react-router-dom';

const Footer = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showContactForm, setShowContactForm] = useState(false);
  const [showHelpForm, setShowHelpForm] = useState(false);
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [contactData, setContactData] = useState({ name: '', email: '', message: '' });
  const [helpData, setHelpData] = useState({ name: '', email: '', issue: '' });
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [isSubmittingHelp, setIsSubmittingHelp] = useState(false);

  // Admin trigger - clicking "Lensshine" with Shift
  const handleAdminTrigger = (e: React.MouseEvent) => {
    if (e.shiftKey) {
      setShowAdminLogin(true);
    }
  };

  const handleAdminLogin = async () => {
    const rawUsername = credentials.username.trim();
    if (!rawUsername || !credentials.password) {
      toast({
        title: "Error",
        description: "Please enter both username and password.",
        variant: "destructive"
      });
      return;
    }

    if (credentials.password !== 'Dev@7668') {
      toast({
        title: "Error",
        description: "Invalid password.",
        variant: "destructive"
      });
      return;
    }

    setIsLoggingIn(true);

    try {
      // Normalize admin username to expected email format without duplicating suffix
      let email = rawUsername;
      if (rawUsername.toLowerCase().endsWith('@lensshine')) {
        email = rawUsername;
      } else if (rawUsername.toLowerCase().endsWith('@lensshine.com')) {
        email = rawUsername;
      } else if (rawUsername.includes('@')) {
        email = rawUsername;
      } else {
        email = `${rawUsername}@lensshine`;
      }

      // Try to sign in with Supabase
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: credentials.password,
      });

      if (error) {
        // If user doesn't exist yet, attempt to sign up the admin user
        if (error.message.includes('Invalid login credentials')) {
          const { error: signUpError } = await supabase.auth.signUp({
            email,
            password: credentials.password,
            options: {
              emailRedirectTo: `${window.location.origin}/admin`,
              data: {
                full_name: rawUsername
              }
            }
          });

          if (signUpError) {
            throw signUpError;
          }

          toast({
            title: "Account Created",
            description: "Admin account created and logged in successfully.",
          });
        } else {
          throw error;
        }
      } else {
        toast({
          title: "Login Successful",
          description: "Welcome to the admin panel.",
        });
      }

      // Close login modal and navigate to admin
      setShowAdminLogin(false);
      setCredentials({ username: '', password: '' });
      navigate('/admin');

    } catch (error: any) {
      console.error('Login error:', error);
      const rawMsg = error?.message || '';
      const isNetworkOrDnsError =
        rawMsg.includes('Failed to fetch') ||
        rawMsg.includes('NetworkError') ||
        rawMsg.includes('ERR_NAME_NOT_RESOLVED') ||
        error?.name === 'AuthRetryableFetchError' ||
        rawMsg.includes('fetch failed');

      const userMessage = isNetworkOrDnsError
        ? "Unable to reach Supabase backend service. Please check your network connection and verify that VITE_SUPABASE_URL in .env is configured with an active Supabase project."
        : (rawMsg || "Failed to log in. Please try again.");

      toast({
        title: "Login Failed",
        description: userMessage,
        variant: "destructive"
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <>
      <footer className="bg-secondary/50 border-t border-border mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          {/* Top Brand Block */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-10 sm:mb-12"
          >
            <img
              src="/images/favicon.png"
              alt="Lensshine Logo"
              className="mx-auto h-9 sm:h-11 w-auto max-w-full mb-4 object-contain dark:invert"
            />
            <p className="text-muted-foreground text-sm font-serif italic max-w-md mx-auto">
              Timeless eyewear crafted for clarity, character, and everyday poise.
            </p>
            <div className="vintage-divider mt-5 max-w-[180px] mx-auto">
              <span className="w-1.5 h-1.5 rotate-45 bg-primary/60 inline-block" />
            </div>
          </motion.div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 sm:gap-12 max-w-3xl mx-auto mb-10 text-center sm:text-left">
            <div className="space-y-3">
              <h4 className="font-sans text-[11px] uppercase tracking-[0.22em] text-primary font-semibold">
                Shop
              </h4>
              <div className="space-y-2 text-sm">
                <Link
                  to="/shop?category=eyeglasses"
                  className="block text-foreground/80 hover:text-primary transition-colors"
                >
                  Eyeglasses
                </Link>
                <Link
                  to="/shop?category=sunglasses"
                  className="block text-foreground/80 hover:text-primary transition-colors"
                >
                  Sunglasses
                </Link>
                <Link
                  to="/shop"
                  className="block text-foreground/80 hover:text-primary transition-colors"
                >
                  All Collections
                </Link>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-sans text-[11px] uppercase tracking-[0.22em] text-primary font-semibold">
                Support
              </h4>
              <div className="space-y-2 text-sm flex flex-col items-center sm:items-start">
                <button
                  type="button"
                  onClick={() => setShowHelpForm(true)}
                  className="inline-flex items-center gap-1.5 text-foreground/80 hover:text-primary transition-colors"
                >
                  <HelpCircle className="h-3.5 w-3.5" strokeWidth={1.6} />
                  Help Center
                </button>
                <a
                  href="/returns"
                  className="block text-foreground/80 hover:text-primary transition-colors"
                >
                  Returns
                </a>
                <button
                  type="button"
                  onClick={() => setShowContactForm(true)}
                  className="inline-flex items-center gap-1.5 text-foreground/80 hover:text-primary transition-colors"
                >
                  <Send className="h-3.5 w-3.5" strokeWidth={1.6} />
                  Contact Us
                </button>
              </div>
            </div>

            <div className="space-y-3 col-span-2 sm:col-span-1">
              <h4 className="font-sans text-[11px] uppercase tracking-[0.22em] text-primary font-semibold">
                Services
              </h4>
              <div className="space-y-2 text-sm">
                <Link
                  to="/prescription-upload"
                  className="block text-foreground/80 hover:text-primary transition-colors"
                >
                  Upload Prescription
                </Link>
                <Link
                  to="/account"
                  className="block text-foreground/80 hover:text-primary transition-colors"
                >
                  My Account
                </Link>
                <Link
                  to="/cart"
                  className="block text-foreground/80 hover:text-primary transition-colors"
                >
                  Shopping Bag
                </Link>
              </div>
            </div>
          </div>

          {/* Social Links */}
          <div className="flex justify-center gap-3 mb-8">
            <Button
              variant="outline"
              size="icon"
              className="h-10 w-10 rounded-full border-border bg-card text-foreground/80 hover:text-primary hover:border-primary/60 transition-colors"
              onClick={() => window.open('https://wa.me/1234567890', '_blank')}
              aria-label="WhatsApp"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.6} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-10 w-10 rounded-full border-border bg-card text-foreground/80 hover:text-primary hover:border-primary/60 transition-colors"
              onClick={() => window.open('https://facebook.com/lensshine', '_blank')}
              aria-label="Facebook"
            >
              <Facebook className="h-4 w-4" strokeWidth={1.6} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-10 w-10 rounded-full border-border bg-card text-foreground/80 hover:text-primary hover:border-primary/60 transition-colors"
              onClick={() => window.open('https://www.instagram.com/lensshine?igsh=cXYxbHg3Mms5dXZs', '_blank')}
              aria-label="Instagram"
            >
              <Instagram className="h-4 w-4" strokeWidth={1.6} />
            </Button>
          </div>

          {/* Copyright */}
          <div className="text-center text-xs text-muted-foreground border-t border-border/80 pt-6 tracking-wide">
            © 1972{' '}
            <span
              className="cursor-pointer hover:text-primary transition-colors font-medium px-0.5"
              onClick={handleAdminTrigger}
              title="Shift+Click for Admin Panel"
            >
              Lensshine
            </span>
            . All rights reserved.
          </div>
        </div>
      </footer>

      {/* Admin Login Modal */}
      {showAdminLogin && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-lg p-6 w-full max-w-sm shadow-xl">
            <p className="section-eyebrow mb-1">Staff Access</p>
            <h3 className="text-2xl font-serif font-semibold text-foreground mb-5">Admin Sign In</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs uppercase tracking-[0.12em] text-muted-foreground block mb-1.5">Username</label>
                <div className="relative">
                  <input
                    type="text"
                    value={credentials.username}
                    onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value }))}
                    className="w-full p-2.5 rounded-sm bg-background border border-border text-foreground text-sm pr-24 focus:outline-none focus:border-primary"
                    placeholder="Enter your name"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">
                    @lensshine
                  </span>
                </div>
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.12em] text-muted-foreground block mb-1.5">Password</label>
                <input
                  type="password"
                  value={credentials.password}
                  onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full p-2.5 rounded-sm bg-background border border-border text-foreground text-sm focus:outline-none focus:border-primary"
                  placeholder="Enter password"
                />
              </div>
              <div className="flex gap-3 pt-1">
                <Button
                  onClick={handleAdminLogin}
                  className="btn-neon flex-1 rounded-sm h-10 text-xs uppercase tracking-[0.14em]"
                  disabled={isLoggingIn}
                >
                  {isLoggingIn ? 'Logging in...' : 'Login'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowAdminLogin(false)}
                  className="btn-ghost-neon flex-1 rounded-sm h-10 text-xs uppercase tracking-[0.14em]"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Footer;
