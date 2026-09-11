import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Newsletter = () => {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim()) {
      toast({
        title: "Email required",
        description: "Please enter your email address",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setIsSubscribed(true);
      toast({
        title: "Welcome to Lensshine!",
        description: "You'll receive exclusive offers and updates",
      });
      
      // Reset after 3 seconds
      setTimeout(() => {
        setIsSubscribed(false);
        setEmail('');
      }, 3000);
      
    } catch (error) {
      toast({
        title: "Subscription failed",
        description: "Please try again later",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="px-4 sm:px-6 py-10 sm:py-12 bg-card/50 rounded-2xl mx-3 sm:mx-auto mb-8 border border-border/50 max-w-4xl shadow-sm"
    >
      <div className="text-center max-w-md mx-auto w-full">
        {!isSubscribed ? (
          <>
            {/* Icon */}
            <motion.div
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, type: "spring" }}
              className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-brand-primary/10 rounded-full mb-4 ring-2 ring-brand-primary/20"
            >
              <Mail className="h-7 w-7 sm:h-8 sm:w-8 text-brand-primary" />
            </motion.div>

            {/* Title */}
            <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-2">
              Stay in Style
            </h2>
            
            {/* Description */}
            <p className="text-muted-foreground text-xs sm:text-sm mb-6 max-w-sm mx-auto">
              Get exclusive offers, new arrivals, and style tips delivered to your inbox
            </p>

            {/* Newsletter Form */}
            <form onSubmit={handleSubscribe} className="space-y-3 w-full">
              <div className="flex flex-col sm:flex-row items-stretch gap-2.5 sm:gap-2 w-full">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 h-11 bg-background border-border/60 focus:border-brand-primary text-sm rounded-xl px-4"
                  required
                />
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="btn-neon h-11 px-6 text-sm font-semibold rounded-xl shrink-0 w-full sm:w-auto shadow-sm"
                >
                  {isLoading ? 'Subscribing...' : 'Subscribe'}
                </Button>
              </div>
              
              <p className="text-[11px] sm:text-xs text-muted-foreground text-center pt-1">
                No spam, unsubscribe anytime. Privacy policy applies.
              </p>
            </form>
          </>
        ) : (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring" }}
            className="text-center py-4"
          >
            {/* Success Icon */}
            <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-green-500/10 rounded-full mb-4 ring-2 ring-green-500/20">
              <Check className="h-7 w-7 sm:h-8 sm:w-8 text-green-500" />
            </div>
            
            <h3 className="text-xl font-bold text-foreground mb-2">
              Welcome aboard! 🎉
            </h3>
            <p className="text-muted-foreground text-xs sm:text-sm">
              Check your inbox for a special welcome offer
            </p>
          </motion.div>
        )}
      </div>
    </motion.section>
  );
};

export default Newsletter;