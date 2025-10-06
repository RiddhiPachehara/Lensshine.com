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
    
    if (!email) {
      toast({
        title: "Email required",
        description: "Please enter your email address",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    
    try {
      // TODO: Integrate with Supabase to store newsletter emails
      // await supabase.from('newsletter_subscriptions').insert({ email })
      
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
      className="px-4 py-12 bg-card/50 rounded-2xl mx-4 mb-8"
    >
      <div className="text-center max-w-md mx-auto">
        {!isSubscribed ? (
          <>
            {/* Icon */}
            <motion.div
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, type: "spring" }}
              className="inline-flex items-center justify-center w-16 h-16 bg-brand-primary/10 rounded-full mb-4"
            >
              <Mail className="h-8 w-8 text-brand-primary" />
            </motion.div>

            {/* Title */}
            <h2 className="text-2xl font-bold text-foreground mb-2">
              Stay in Style
            </h2>
            
            {/* Description */}
            <p className="text-muted-foreground text-sm mb-6">
              Get exclusive offers, new arrivals, and style tips delivered to your inbox
            </p>

            {/* Newsletter Form */}
            <form onSubmit={handleSubscribe} className="space-y-4">
              <div className="relative">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pr-24 bg-background border-border/50 focus:border-brand-primary"
                />
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="absolute right-1 top-1 bottom-1 btn-neon px-4 text-xs"
                >
                  {isLoading ? '...' : 'Subscribe'}
                </Button>
              </div>
              
              <p className="text-xs text-muted-foreground">
                No spam, unsubscribe anytime. Privacy policy applies.
              </p>
            </form>
          </>
        ) : (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring" }}
            className="text-center"
          >
            {/* Success Icon */}
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500/10 rounded-full mb-4">
              <Check className="h-8 w-8 text-green-500" />
            </div>
            
            <h3 className="text-xl font-bold text-foreground mb-2">
              Welcome aboard! 🎉
            </h3>
            <p className="text-muted-foreground text-sm">
              Check your inbox for a special welcome offer
            </p>
          </motion.div>
        )}
      </div>
    </motion.section>
  );
};

export default Newsletter;