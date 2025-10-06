import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX, Instagram, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

const InstagramShowcase = () => {
  const [isMuted, setIsMuted] = useState(true);
  const [reels, setReels] = useState<any[]>([]);
  const videoRefs = useRef<{ [key: string]: HTMLVideoElement | null }>({});

  useEffect(() => {
    fetchInstagramReels();
  }, []);

  const fetchInstagramReels = async () => {
    try {
      const { data } = await supabase
        .from('instagram_reels')
        .select('*')
        .eq('is_active', true)
        .order('position')
        .limit(6);
      
      if (data) {
        setReels(data);
      }
    } catch (error) {
      console.error('Error fetching Instagram reels:', error);
    }
  };

  // Fallback placeholder data
  const defaultReels = [
    {
      id: 1,
      instagram_url: '#',
      thumbnail_url: '',
      fallback: 'bg-gradient-to-br from-purple-500 to-pink-500'
    },
    {
      id: 2,
      instagram_url: '#',
      thumbnail_url: '',
      fallback: 'bg-gradient-to-br from-blue-500 to-teal-500'
    },
    {
      id: 3,
      instagram_url: '#',
      thumbnail_url: '',
      fallback: 'bg-gradient-to-br from-orange-500 to-red-500'
    }
  ];

  const instagramReels = reels.length > 0 ? reels : defaultReels;

  const toggleMute = () => {
    setIsMuted(!isMuted);
    Object.values(videoRefs.current).forEach(video => {
      if (video) {
        video.muted = !isMuted;
      }
    });
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="px-4 py-8"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-foreground mb-2">
            Instagram Showcase
          </h2>
          <p className="text-muted-foreground text-sm">
            See how others style their Lensshine
          </p>
        </div>
        <div className="flex gap-2">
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
            className="text-brand-primary"
            onClick={() => window.open('https://www.instagram.com/lensshine?igsh=cXYxbHg3Mms5dXZs', '_blank', 'noopener,noreferrer')}
            aria-label="Visit Instagram"
          >
            <Instagram className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Instagram Stories Horizontal Scroll */}
      <div className="overflow-hidden">
        <div className="flex gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-4">
          {instagramReels.slice(0, 6).map((reel, index) => (
            <motion.div
              key={reel.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="relative w-32 h-56 rounded-2xl overflow-hidden cursor-pointer flex-shrink-0 snap-center"
            >
              {/* Video or Thumbnail */}
              {reel.video_url ? (
                <video
                  ref={(el) => videoRefs.current[reel.id] = el}
                  src={reel.video_url}
                  className="absolute inset-0 w-full h-full object-cover"
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  poster={reel.thumbnail_url}
                  onClick={() => window.open(reel.instagram_url, '_blank', 'noopener,noreferrer')}
                />
              ) : reel.thumbnail_url ? (
                <img 
                  src={reel.thumbnail_url} 
                  alt="Instagram reel thumbnail"
                  className="absolute inset-0 w-full h-full object-cover"
                  onClick={() => window.open(reel.instagram_url, '_blank', 'noopener,noreferrer')}
                />
              ) : (
                <div 
                  className={`absolute inset-0 ${reel.fallback || 'bg-gradient-to-br from-purple-500 to-pink-500'}`}
                  onClick={() => window.open(reel.instagram_url, '_blank', 'noopener,noreferrer')}
                />
              )}

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

              {/* Instagram Icon */}
<Button
  variant="ghost"
  size="icon"
  className="absolute top-2 right-2 bg-black/30 hover:bg-black/50 text-white w-6 h-6 z-20"
  onClick={() => window.open(reel.instagram_url, '_blank', 'noopener,noreferrer')}
>
  <Instagram className="h-3 w-3" />
</Button>

{/* Clickable Overlay */}
<div
  className="absolute inset-0 cursor-pointer z-10"
  onClick={() => window.open(reel.instagram_url, '_blank', 'noopener,noreferrer')}
></div>

{/* Instagram Badge */}
<div
  className="absolute bottom-2 left-2 right-2 text-white text-xs z-20 cursor-pointer"
  onClick={() => window.open(reel.instagram_url, '_blank', 'noopener,noreferrer')}
>
  <div className="bg-black/50 rounded px-2 py-1 text-center">
    <Instagram className="h-3 w-3 inline mr-1" />
    Tap to view
  </div>
</div>

              {/* Hover Effect */}
              <motion.div
                whileHover={{ opacity: 1 }}
                initial={{ opacity: 0 }}
                className="absolute inset-0 bg-brand-primary/10"
              />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="flex gap-3 mt-6"
      >
        <Button 
          className="btn-neon flex-1"
          onClick={() => window.open('https://www.instagram.com/lensshine?igsh=cXYxbHg3Mms5dXZs', '_blank', 'noopener,noreferrer')}
        >
          <ExternalLink className="h-4 w-4 mr-2" />
          Explore More
        </Button>
        <Button 
          variant="outline" 
          className="btn-ghost-neon flex-1"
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