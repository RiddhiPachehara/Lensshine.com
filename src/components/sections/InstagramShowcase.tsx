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
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16 max-w-7xl mx-auto border-t border-border/70"
    >
      {/* Header */}
      <div className="flex items-end justify-between mb-7 gap-4">
        <div>
          <p className="section-eyebrow mb-1.5">@lensshine</p>
          <h2 className="text-2xl sm:text-3xl font-serif font-medium text-foreground">
            Journal &amp; Reels
          </h2>
          <p className="text-muted-foreground text-xs sm:text-sm mt-1">
            See how patrons style their Lensshine frames
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden md:flex items-center gap-1 mr-1">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full border-border bg-card hover:border-primary/60"
              onClick={scrollLeft}
              aria-label="Previous reels"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full border-border bg-card hover:border-primary/60"
              onClick={scrollRight}
              aria-label="Next reels"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
            </Button>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full text-foreground hover:text-primary"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute videos" : "Mute videos"}
          >
            {isMuted ? <VolumeX className="h-4 w-4" strokeWidth={1.6} /> : <Volume2 className="h-4 w-4" strokeWidth={1.6} />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full text-primary hover:bg-accent/60"
            onClick={() => window.open('https://www.instagram.com/lensshine?igsh=cXYxbHg3Mms5dXZs', '_blank', 'noopener,noreferrer')}
            aria-label="Visit Instagram"
          >
            <Instagram className="h-4 w-4" strokeWidth={1.6} />
          </Button>
        </div>
      </div>

      {/* Reels Carousel */}
      <div className="relative">
        <div
          ref={scrollContainerRef}
          className="flex gap-4 sm:gap-5 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-3"
        >
          {displayReels.map((reel, index) => {
            const shortcode = reel.shortcode || extractShortcode(reel.instagram_url);
            const embedUrl = shortcode ? `https://www.instagram.com/reel/${shortcode}/embed/` : null;

            return (
              <motion.div
                key={reel.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                onClick={() => handleReelClick(reel.instagram_url)}
                className="relative w-[210px] sm:w-[230px] md:w-[245px] h-[360px] sm:h-[395px] md:h-[420px] rounded-md overflow-hidden cursor-pointer flex-shrink-0 snap-center border border-border bg-[#1B1612] shadow-sm hover:border-primary/60 transition-all duration-300 group"
              >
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
                  <div className="absolute inset-0 w-full h-full bg-[#1B1612] flex items-center justify-center overflow-hidden">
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
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-[#2B221B] to-[#16120F] flex flex-col items-center justify-center p-6 text-center">
                    <div className="w-12 h-12 rounded-full border border-[#C7A46B]/50 flex items-center justify-center text-[#D7BA85] mb-4">
                      <Instagram className="h-5 w-5" strokeWidth={1.6} />
                    </div>
                    <span className="text-[#FAF5EC] font-serif text-base">@lensshine</span>
                    <p className="text-xs text-[#C9BDA9] mt-2 line-clamp-2">
                      {reel.caption || 'Watch on Instagram'}
                    </p>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[#16110D]/80 via-transparent to-[#16110D]/25 pointer-events-none" />

                <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-20 pointer-events-none">
                  <span className="bg-[#16110D]/65 backdrop-blur-sm px-2.5 py-0.5 rounded-sm text-[#FAF5EC] text-[10px] uppercase tracking-[0.16em] border border-[#FAF5EC]/15">
                    Reel
                  </span>
                  <div className="w-7 h-7 rounded-full bg-[#16110D]/65 backdrop-blur-sm flex items-center justify-center text-[#FAF5EC] border border-[#FAF5EC]/15 group-hover:border-[#C7A46B] group-hover:text-[#D7BA85] transition-colors">
                    <Instagram className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </div>
                </div>

                <div className="absolute inset-0 z-10" />

                <div className="absolute bottom-3 left-3 right-3 z-20 pointer-events-auto">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReelClick(reel.instagram_url);
                    }}
                    className="w-full py-2 px-3 rounded-sm bg-[#FAF5EC]/90 hover:bg-[#C7A46B] text-[#1C1611] text-[11px] uppercase tracking-[0.14em] font-medium flex items-center justify-center gap-2 transition-colors"
                  >
                    <Instagram className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
                    <span>View Reel</span>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 mt-7 max-w-md mx-auto">
        <Button
          className="btn-neon flex-1 h-10 rounded-sm text-xs uppercase tracking-[0.15em]"
          onClick={() => window.open('https://www.instagram.com/lensshine?igsh=cXYxbHg3Mms5dXZs', '_blank', 'noopener,noreferrer')}
        >
          <ExternalLink className="h-3.5 w-3.5 mr-2" strokeWidth={1.6} />
          Explore More
        </Button>
        <Button
          variant="outline"
          className="btn-ghost-neon flex-1 h-10 rounded-sm text-xs uppercase tracking-[0.15em]"
          onClick={() => window.open('https://www.instagram.com/lensshine?igsh=cXYxbHg3Mms5dXZs', '_blank', 'noopener,noreferrer')}
        >
          <Instagram className="h-3.5 w-3.5 mr-2" strokeWidth={1.6} />
          Follow Lensshine
        </Button>
      </div>
    </motion.section>
  );
};

export default InstagramShowcase;
