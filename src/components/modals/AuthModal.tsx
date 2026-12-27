import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, User as UserIcon, Eye, EyeOff, Sparkles, LogIn, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, authModalMode, signIn, signUp } = useAuth();
  const [isSignUp, setIsSignUp] = useState(authModalMode === 'signup');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setIsSignUp(authModalMode === 'signup');
    setFormError(null);
  }, [authModalMode, isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setFormError('Please fill in all required fields.');
      return;
    }

    if (isSignUp) {
      if (!fullName.trim()) {
        setFormError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setFormError('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setFormError('Passwords do not match.');
        return;
      }

      setIsSubmitting(true);
      const res = await signUp(cleanEmail, password, fullName);
      setIsSubmitting(false);
      if (res.error) {
        setFormError(res.errorMessage || res.error.message || 'Registration failed.');
      }
    } else {
      setIsSubmitting(true);
      const res = await signIn(cleanEmail, password);
      setIsSubmitting(false);
      if (res.error) {
        setFormError(res.errorMessage || res.error.message || 'Invalid email or password.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeAuthModal}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
      />

      {/* Modal Dialog */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 15 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-md bg-card border border-border rounded-lg shadow-2xl p-6 sm:p-7 z-10 overflow-hidden"
      >
        {/* Subtle inset brass corner accent */}
        <div className="absolute -top-16 -right-16 w-32 h-32 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={closeAuthModal}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground rounded-full h-8 w-8"
        >
          <X className="h-4 w-4" />
        </Button>

        {/* Header Branding */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-brand-primary/10 text-brand-primary mb-3">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-foreground">
            {isSignUp ? 'Create Your Account' : 'Welcome to Lensshine'}
          </h2>
          <p className="text-muted-foreground text-xs sm:text-sm mt-1">
            {isSignUp 
              ? 'Join to track orders, save prescriptions & curate wishlists'
              : 'Sign in to access your eyewear prescriptions and orders'}
          </p>
        </div>

        {/* Mode Switch Tabs */}
        <div className="flex bg-muted/60 p-1 rounded-xl mb-5 border border-border/50">
          <button
            type="button"
            onClick={() => { setIsSignUp(false); setFormError(null); }}
            className={`flex-1 py-2 text-xs sm:text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              !isSignUp ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => { setIsSignUp(true); setFormError(null); }}
            className={`flex-1 py-2 text-xs sm:text-sm font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              isSignUp ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Register</span>
          </button>
        </div>

        {/* Error Alert */}
        {formError && (
          <div className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-xs">
            {formError}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {isSignUp && (
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Full Name</Label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="e.g. Sarah Jenkins"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="pl-9 h-10 bg-background text-sm rounded-xl border-border/60 focus:border-brand-primary"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Email Address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-9 h-10 bg-background text-sm rounded-xl border-border/60 focus:border-brand-primary"
                required
              />
            </div>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-9 pr-10 h-10 bg-background text-sm rounded-xl border-border/60 focus:border-brand-primary"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {isSignUp && (
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Confirm Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="pl-9 h-10 bg-background text-sm rounded-xl border-border/60 focus:border-brand-primary"
                  required
                />
              </div>
            </div>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full btn-neon h-11 text-xs uppercase tracking-[0.16em] rounded-sm mt-2"
          >
            {isSubmitting ? 'Processing...' : isSignUp ? 'Create Account' : 'Sign In'}
          </Button>
        </form>

        {/* Footer Note */}
        <p className="text-center text-[11px] text-muted-foreground mt-4">
          By continuing, you agree to Lensshine's Terms of Service and Privacy Policy.
        </p>
      </motion.div>
    </div>
  );
};
