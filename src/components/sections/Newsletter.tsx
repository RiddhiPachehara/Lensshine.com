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
      await new Promise(resolve => setTimeout(resolve, 1000));

      setIsSubscribed(true);
      toast({
        title: "Welcome to Lensshine!",
        description: "You'll receive exclusive offers and updates",
      });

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
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="max-w-3xl mx-auto rounded-lg border border-border bg-card p-8 sm:p-12 text-center shadow-sm relative overflow-hidden">
        {/* Subtle inset brass corner frame */}
        <div className="hidden sm:block absolute inset-2.5 border border-primary/20 pointer-events-none rounded-md" />

        <div className="relative z-10 max-w-md mx-auto w-full">
          {!isSubscribed ? (
            <>
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-primary/35 bg-secondary/70 mb-4">
                <Mail className="h-5 w-5 text-primary" strokeWidth={1.6} />
              </div>

              <p className="section-eyebrow mb-2">Private Dispatch</p>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-foreground mb-2">
                Stay in Style
              </h2>

              <p className="text-muted-foreground text-xs sm:text-sm mb-6 leading-relaxed">
                Receive early access to new collections, seasonal privileges, and styling notes.
              </p>

              <form onSubmit={handleSubscribe} className="space-y-3 w-full">
                <div className="flex flex-col sm:flex-row items-stretch gap-2.5 w-full">
                  <Input
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 h-10 bg-background border-border focus-visible:ring-1 focus-visible:ring-primary text-sm rounded-sm px-4"
                    required
                  />
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="btn-neon h-10 px-6 text-xs uppercase tracking-[0.15em] rounded-sm shrink-0 w-full sm:w-auto"
                  >
                    {isLoading ? 'Subscribing...' : 'Subscribe'}
                  </Button>
                </div>

                <p className="text-[11px] text-muted-foreground pt-1">
                  No spam, unsubscribe anytime. Privacy policy applies.
                </p>
              </form>
            </>
          ) : (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center py-4"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-primary/40 bg-accent mb-4">
                <Check className="h-5 w-5 text-primary" strokeWidth={1.8} />
              </div>

              <h3 className="font-serif text-2xl font-medium text-foreground mb-2">
                Welcome aboard
              </h3>
              <p className="text-muted-foreground text-xs sm:text-sm">
                Check your inbox for a special welcome note.
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </motion.section>
  );
};

export default Newsletter;
