import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX, Instagram, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

interface ShowcaseReel {
  id: string | number;
  instagram_url: string;
  shortcode?: string;
  video_url?: string;
  thumbnail_url?: string;
  caption?: string;
}

const DEFAULT_REELS: ShowcaseReel[] = [
  {
    id: 'reel-1',
    instagram_url: 'https://www.instagram.com/reel/DZZ-ge9xcXq/?utm_source=ig_web_copy_link&stkn=MzRlODBiNWFlZA==',
    shortcode: 'DZZ-ge9xcXq',
    caption: 'Discover Modern Aesthetics'
  },
  {
    id: 'reel-2',
    instagram_url: 'https://www.instagram.com/reel/DZfgCiOxPTZ/?utm_source=ig_web_copy_link&stkn=MzRlODBiNWFlZA==',
    shortcode: 'DZfgCiOxPTZ',
    caption: 'Signature Lensshine Craftsmanship'
  },
  {
    id: 'reel-3',
    instagram_url: 'https://www.instagram.com/reel/DYRgzwBRybN/?utm_source=ig_web_copy_link&stkn=MzRlODBiNWFlZA==',
    shortcode: 'DYRgzwBRybN',
    caption: 'Premium Tinted Sunglasses'
  },
  {
    id: 'reel-4',
    instagram_url: 'https://www.instagram.com/reel/DTIP2B0kZhM/?utm_source=ig_web_copy_link&stkn=MzRlODBiNWFlZA==',
    shortcode: 'DTIP2B0kZhM',
    caption: 'Everyday Designer Frames'
  },
  {
    id: 'reel-5',
    instagram_url: 'https://www.instagram.com/reel/C2ZGMeTufhb/?utm_source=ig_web_copy_link&stkn=MzRlODBiNWFlZA==',
    shortcode: 'C2ZGMeTufhb',
    caption: 'Timeless Eyewear Looks'
  }
];

// Helper to extract shortcode from an Instagram URL
const extractShortcode = (url: string): string => {
  const match = url.match(/\/reel\/([a-zA-Z0-9_-]+)/) || url.match(/\/p\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : '';
};

const InstagramShowcase = () => {
  const [isMuted, setIsMuted] = useState(true);
  const [reels, setReels] = useState<ShowcaseReel[]>([]);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<{ [key: string]: HTMLVideoElement | null }>({});

  useEffect(() => {
    fetchInstagramReels();
  }, []);

  const fetchInstagramReels = async () => {
    try {
      const { data, error } = await supabase
        .from('instagram_reels')
        .select('*')
        .eq('is_active', true)
        .order('position')
        .limit(10);
      
      if (!error && data && data.length > 0) {
        const mapped = data.map((item: any) => ({
          id: item.id,
          instagram_url: item.instagram_url,
          shortcode: extractShortcode(item.instagram_url),
          thumbnail_url: item.thumbnail_url,
          video_url: item.video_url
        }));
        setReels(mapped);
      }
    } catch (error) {
      console.error('Error fetching Instagram reels:', error);
    }
  };

  const displayReels: ShowcaseReel[] = reels.length > 0 ? reels : DEFAULT_REELS;

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    Object.values(videoRefs.current).forEach(video => {
      if (video) {
        video.muted = nextMuted;
      }
    });
  };

  const handleReelClick = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -280, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 280, behavior: 'smooth' });
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="px-4 sm:px-6 lg:px-8 py-10 max-w-7xl mx-auto"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-1">
            Instagram Showcase
          </h2>
          <p className="text-muted-foreground text-xs sm:text-sm">
            See how others style their Lensshine
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Scroll arrows for desktop */}
          <div className="hidden md:flex items-center gap-1 mr-2">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full border-border/60 hover:bg-muted"
              onClick={scrollLeft}
              aria-label="Previous reels"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full border-border/60 hover:bg-muted"
              onClick={scrollRight}
              aria-label="Next reels"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <Button 
            variant="ghost" 
            size="icon" 
            className="text-foreground hover:text-primary"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute videos" : "Mute videos"}
          >
            {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-brand-primary hover:text-brand-primary/80"
            onClick={() => window.open('https://www.instagram.com/lensshine?igsh=cXYxbHg3Mms5dXZs', '_blank', 'noopener,noreferrer')}
            aria-label="Visit Instagram"
          >
            <Instagram className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Reels Carousel */}
      <div className="relative">
        <div 
          ref={scrollContainerRef}
          className="flex gap-4 sm:gap-6 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-4 pt-1 px-1"
        >
          {displayReels.map((reel, index) => {
            const shortcode = reel.shortcode || extractShortcode(reel.instagram_url);
            const embedUrl = shortcode ? `https://www.instagram.com/reel/${shortcode}/embed/` : null;

            return (
              <motion.div
                key={reel.id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                onClick={() => handleReelClick(reel.instagram_url)}
                className="relative w-[210px] sm:w-[230px] md:w-[250px] h-[370px] sm:h-[400px] md:h-[440px] rounded-2xl overflow-hidden cursor-pointer flex-shrink-0 snap-center border border-border/50 bg-neutral-900 shadow-md hover:shadow-2xl hover:border-brand-primary/50 transition-all duration-300 group"
              >
                {/* Direct Video if available */}
                {reel.video_url ? (
                  <video
                    ref={(el) => { videoRefs.current[String(reel.id)] = el; }}
                    src={reel.video_url}
                    className="absolute inset-0 w-full h-full object-cover"
                    autoPlay
                    loop
                    muted={isMuted}
                    playsInline
                    poster={reel.thumbnail_url}
                  />
                ) : embedUrl ? (
                  /* Instagram Embedded Reel */
                  <div className="absolute inset-0 w-full h-full bg-neutral-950 flex items-center justify-center overflow-hidden">
                    <iframe
                      src={embedUrl}
                      title={`Instagram Reel ${index + 1}`}
                      className="w-full h-full border-0 pointer-events-none scale-[1.03]"
                      scrolling="no"
                      allow="encrypted-media"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  /* Fallback Reel Preview Card */
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-950 flex flex-col items-center justify-center p-6 text-center">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-yellow-500 via-pink-500 to-purple-600 flex items-center justify-center text-white mb-4 shadow-lg">
                      <Instagram className="h-7 w-7" />
                    </div>
                    <span className="text-white font-semibold text-sm">@lensshine</span>
                    <p className="text-xs text-neutral-400 mt-2 line-clamp-2">
                      {reel.caption || 'Watch on Instagram'}
                    </p>
                  </div>
                )}

                {/* Soft gradient overlay for contrast */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30 pointer-events-none transition-opacity duration-300 group-hover:from-black/90" />

                {/* Top Instagram Handle Badge */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-20 pointer-events-none">
                  <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-white text-[11px] font-medium border border-white/10">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <span>Reel</span>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center text-white border border-white/10 group-hover:bg-brand-primary group-hover:text-brand-dark transition-colors">
                    <Instagram className="h-3.5 w-3.5" />
                  </div>
                </div>

                {/* Interactive Clickable Overlay */}
                <div className="absolute inset-0 z-10" />

                {/* Bottom "Tap to view" Action Pill */}
                <div className="absolute bottom-3 left-3 right-3 z-20 pointer-events-auto">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReelClick(reel.instagram_url);
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-black/75 hover:bg-brand-primary text-white hover:text-brand-dark text-xs font-semibold backdrop-blur-md border border-white/20 hover:border-transparent flex items-center justify-center gap-2 shadow-lg transition-all duration-200 active:scale-95"
                  >
                    <Instagram className="h-3.5 w-3.5 shrink-0" />
                    <span>Tap to view</span>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="flex flex-col sm:flex-row gap-3 mt-6"
      >
        <Button 
          className="btn-neon flex-1 h-11"
          onClick={() => window.open('https://www.instagram.com/lensshine?igsh=cXYxbHg3Mms5dXZs', '_blank', 'noopener,noreferrer')}
        >
          <ExternalLink className="h-4 w-4 mr-2" />
          Explore More
        </Button>
        <Button 
          variant="outline" 
          className="btn-ghost-neon flex-1 h-11"
          onClick={() => window.open('https://www.instagram.com/lensshine?igsh=cXYxbHg3Mms5dXZs', '_blank', 'noopener,noreferrer')}
        >
          <Instagram className="h-4 w-4 mr-2" />
          Follow Lensshine
        </Button>
      </motion.div>
    </motion.section>
  );
};

export default InstagramShowcase;