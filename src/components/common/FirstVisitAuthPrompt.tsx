import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, LogIn, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';

export const FirstVisitAuthPrompt: React.FC = () => {
  const { user, isLoading, openAuthModal } = useAuth();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      const hasPrompted = sessionStorage.getItem('lensshine_welcome_prompted');
      if (!hasPrompted) {
        // Show after a brief 1.2s delay so initial page layout is settled
        const timer = setTimeout(() => {
          setIsVisible(true);
        }, 1200);
        return () => clearTimeout(timer);
      }
    } else {
      setIsVisible(false);
    }
  }, [user, isLoading]);

  const handleDismiss = () => {
    sessionStorage.setItem('lensshine_welcome_prompted', 'true');
    setIsVisible(false);
  };

  const handleSignInClick = () => {
    sessionStorage.setItem('lensshine_welcome_prompted', 'true');
    setIsVisible(false);
    openAuthModal('signin');
  };

  if (!isVisible || user) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center p-4 pointer-events-none">
        {/* Backdrop for mobile */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleDismiss}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm pointer-events-auto sm:hidden"
        />

        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.95 }}
          transition={{ duration: 0.3 }}
          className="relative w-full max-w-md bg-card/95 backdrop-blur-md border border-border/80 rounded-2xl shadow-2xl p-5 pointer-events-auto border-t-2 border-t-brand-primary"
        >
          {/* Close button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDismiss}
            className="absolute top-3 right-3 text-muted-foreground hover:text-foreground h-7 w-7 rounded-full"
            aria-label="Dismiss prompt"
          >
            <X className="h-4 w-4" />
          </Button>

          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-brand-primary/15 text-brand-primary flex items-center justify-center shrink-0">
              <Sparkles className="h-5 w-5" />
            </div>

            <div className="flex-1 pr-4">
              <h3 className="text-base font-bold text-foreground">
                Welcome to Lensshine
              </h3>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Sign in to save your prescription, track orders, and unlock exclusive member styling benefits.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 mt-4 pt-3 border-t border-border/40">
            <Button
              onClick={handleSignInClick}
              className="flex-1 btn-neon h-9 text-xs font-semibold rounded-xl"
            >
              <LogIn className="h-3.5 w-3.5 mr-1.5" />
              Sign In / Register
            </Button>
            <Button
              variant="outline"
              onClick={handleDismiss}
              className="btn-ghost-neon h-9 text-xs rounded-xl px-4"
            >
              Continue Browsing
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
