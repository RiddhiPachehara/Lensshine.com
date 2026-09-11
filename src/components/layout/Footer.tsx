import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { MessageCircle, Instagram, Facebook, Send, HelpCircle, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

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
  
  // Link animations
  const linkVariants = {
    initial: { opacity: 0, y: 10 },
    hover: { y: -2, scale: 1.05 },
    whileInView: { opacity: 1, y: 0, transition: { duration: 0.3 } }
  };

  // Modal animations
  const modalVariants = {
    initial: { scale: 0.9, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0.9, opacity: 0 }
  };

  return (
    <>
      <motion.footer
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true, margin: "-10px" }}
        className="bg-card border-t border-border mt-16 relative overflow-hidden"
      >
        {/* Blue Glow Background Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-blue-600/5 blur-3xl -z-10 animate-pulse"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Logo Section - Full width, responsive */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true, margin: "-10px" }}
            className="text-center mb-8 lg:mb-12"
          >
            {/* Light Mode Logo */}
            <img
              src="/Logo Img2.png" // Replace with your light mode logo path
              alt="Lensshine Logo Light"
              className="mx-auto w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 mb-4 object-contain dark:hidden hover:shadow-[0_0_20px_rgba(59,130,246,0.5)] transition-shadow duration-300"
            />
            {/* Dark Mode Logo */}
            <img
              src="\apple-touch-icon.png" // Replace with your dark mode logo path
              alt="Lensshine Logo Dark"
              className="mx-auto w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 mb-4 object-contain hidden dark:block hover:shadow-[0_0_20px_rgba(59,130,246,0.5)] transition-shadow duration-300"
            />
            <motion.p 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              viewport={{ once: true, margin: "-10px" }}
              className="text-muted-foreground text-sm sm:text-base mt-2 max-w-md mx-auto"
            >
              Perfect vision and style for everyone
            </motion.p>
          </motion.div>

          {/* Links Section - Centered on all screen sizes with balanced spacing */}
          <div className="flex flex-row justify-center items-start gap-12 sm:gap-20 md:gap-32 lg:gap-40 mb-12 max-w-3xl mx-auto px-4">
            {/* Shop Column - Centered on all screens */}
            <motion.div
              initial="initial"
              whileInView="whileInView"
              viewport={{ once: true, margin: "-10px" }}
              variants={{ whileInView: { transition: { staggerChildren: 0.1, delayChildren: 0.6 } } }}
              className="space-y-4 text-center min-w-[120px] sm:min-w-[140px]"
            >
              <h4 className="font-semibold text-foreground text-base sm:text-lg mb-3 glow-text cursor-pointer hover:shadow-[0_0_15px_rgba(59,130,246,0.6)] transition-all duration-300 px-2 py-1 rounded inline-block">Shop</h4>
              <div className="space-y-2">
                <motion.a 
                  href="/shop?category=eyeglasses"
                  variants={linkVariants}
                  whileHover="hover"
                  className="block text-muted-foreground hover:text-brand-primary transition-all duration-300 text-center hover:shadow-[0_0_20px_rgba(59,130,246,0.6)] px-2 py-1 rounded mx-auto max-w-max text-sm sm:text-base"
                >
                  Eyeglasses
                </motion.a>
                <motion.a 
                  href="/shop?category=sunglasses"
                  variants={linkVariants}
                  whileHover="hover"
                  className="block text-muted-foreground hover:text-brand-primary transition-all duration-300 text-center hover:shadow-[0_0_20px_rgba(59,130,246,0.6)] px-2 py-1 rounded mx-auto max-w-max text-sm sm:text-base"
                >
                  Sunglasses
                </motion.a>
                <motion.a 
                  href="/shop"
                  variants={linkVariants}
                  whileHover="hover"
                  className="block text-muted-foreground hover:text-brand-primary transition-all duration-300 text-center hover:shadow-[0_0_20px_rgba(59,130,246,0.6)] px-2 py-1 rounded mx-auto max-w-max text-sm sm:text-base"
                >
                  Collections
                </motion.a>
              </div>
            </motion.div>

            {/* Support Column - Centered on all screens */}
            <motion.div
              initial="initial"
              whileInView="whileInView"
              viewport={{ once: true, margin: "-10px" }}
              variants={{ whileInView: { transition: { staggerChildren: 0.1, delayChildren: 0.6 } } }}
              className="space-y-4 text-center min-w-[120px] sm:min-w-[140px]"
            >
              <h4 className="font-semibold text-foreground text-base sm:text-lg mb-3 glow-text cursor-pointer hover:shadow-[0_0_15px_rgba(59,130,246,0.6)] transition-all duration-300 px-2 py-1 rounded inline-block">Support</h4>
              <div className="space-y-2">
                <motion.div
                  variants={linkVariants}
                  whileHover="hover"
                  className="block mx-auto max-w-max"
                  onClick={() => setShowHelpForm(true)}
                >
                  <Button
                    variant="link"
                    className="p-0 h-auto text-muted-foreground hover:text-brand-primary transition-all duration-300 hover:shadow-[0_0_20px_rgba(59,130,246,0.6)] text-center flex items-center gap-2 justify-center mx-auto text-sm sm:text-base"
                  >
                    <HelpCircle className="h-4 w-4" />
                    Help Center
                  </Button>
                </motion.div>
                <motion.a 
                  href="/returns" // Assume a returns page; adjust as needed
                  variants={linkVariants}
                  whileHover="hover"
                  className="block text-muted-foreground hover:text-brand-primary transition-all duration-300 text-center hover:shadow-[0_0_20px_rgba(59,130,246,0.6)] px-2 py-1 rounded mx-auto max-w-max text-sm sm:text-base"
                >
                  Returns
                </motion.a>
                <motion.div
                  variants={linkVariants}
                  whileHover="hover"
                  className="block mx-auto max-w-max"
                  onClick={() => setShowContactForm(true)}
                >
                  <Button
                    variant="link"
                    className="p-0 h-auto text-muted-foreground hover:text-brand-primary transition-all duration-300 hover:shadow-[0_0_20px_rgba(59,130,246,0.6)] text-center flex items-center gap-2 justify-center mx-auto text-sm sm:text-base"
                  >
                    <Send className="h-4 w-4" />
                    Contact Us
                  </Button>
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Social Icons - Centered, with animations and shining effect */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            viewport={{ once: true, margin: "-10px" }}
            className="flex justify-center gap-4 sm:gap-6 mb-8 flex-wrap"
          >
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="group relative overflow-hidden"
            >
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-12 w-12 text-muted-foreground hover:text-brand-primary hover:shadow-[0_0_25px_rgba(59,130,246,0.7)] transition-all duration-300 bg-card/50 group-hover:bg-green-500/20 rounded-xl relative"
                onClick={() => window.open('https://wa.me/1234567890', '_blank')}
              >
                <MessageCircle className="h-5 w-5 relative z-10" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform -translate-x-full group-hover:translate-x-full transition-transform duration-700 opacity-0 group-hover:opacity-100"></div>
              </Button>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.1, rotate: -5 }}
              className="group relative overflow-hidden"
            >
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-12 w-12 text-muted-foreground hover:text-brand-primary hover:shadow-[0_0_25px_rgba(59,130,246,0.7)] transition-all duration-300 bg-card/50 group-hover:bg-blue-500/20 rounded-xl relative"
                onClick={() => window.open('https://facebook.com/lensshine', '_blank')}
              >
                <Facebook className="h-5 w-5 relative z-10" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform -translate-x-full group-hover:translate-x-full transition-transform duration-700 opacity-0 group-hover:opacity-100"></div>
              </Button>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="group relative overflow-hidden"
            >
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-12 w-12 text-muted-foreground hover:text-brand-primary hover:shadow-[0_0_25px_rgba(59,130,246,0.7)] transition-all duration-300 bg-card/50 group-hover:bg-pink-500/20 rounded-xl relative"
                onClick={() => window.open('https://www.instagram.com/lensshine?igsh=cXYxbHg3Mms5dXZs', '_blank')}
              >
                <Instagram className="h-5 w-5 relative z-10" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform -translate-x-full group-hover:translate-x-full transition-transform duration-700 opacity-0 group-hover:opacity-100"></div>
              </Button>
            </motion.div>
          </motion.div>

          {/* Copyright - Full width, centered */}
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1 }}
            viewport={{ once: true, margin: "-10px" }}
            className="text-center text-xs sm:text-sm text-muted-foreground border-t border-border pt-6"
          >
            © 2024{' '}
            <span 
              className="cursor-pointer hover:text-brand-primary transition-colors font-medium hover:shadow-[0_0_10px_rgba(59,130,246,0.3)] px-1 rounded"
              onClick={handleAdminTrigger}
              title="Shift+Click for Admin Panel"
            >
              Lensshine
            </span>
            . All rights reserved.
          </motion.div>
        </div>
      </motion.footer>

      {/* Admin Login Modal */}
      {showAdminLogin && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-background rounded-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-foreground mb-4">Admin Login</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">Username</label>
                <div className="relative">
                  <input
                    type="text"
                    value={credentials.username}
                    onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value }))}
                    className="w-full p-3 rounded-lg bg-card border border-border text-foreground pr-20"
                    placeholder="Enter your name"
                  />
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground text-sm">
                    @lensshine
                  </span>
                </div>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Password</label>
                <input
                  type="password"
                  value={credentials.password}
                  onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full p-3 rounded-lg bg-card border border-border text-foreground"
                  placeholder="Dev@7668"
                />

              </div>
              <div className="flex gap-3">
                <Button 
                  onClick={handleAdminLogin} 
                  className="btn-neon flex-1"
                  disabled={isLoggingIn}
                >
                  {isLoggingIn ? 'Logging in...' : 'Login'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowAdminLogin(false)}
                  className="flex-1"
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
