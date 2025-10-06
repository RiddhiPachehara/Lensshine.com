import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';

const ExclusivelyAtLensshine = () => {
  const [exclusiveContent, setExclusiveContent] = useState<any[]>([]);

  useEffect(() => {
    fetchExclusiveContent();
  }, []);

  const fetchExclusiveContent = async () => {
    try {
      const { data } = await supabase
        .from('section_content')
        .select('*')
        .eq('section_type', 'exclusively_at_lensshine')
        .eq('is_active', true)
        .order('position')
        .limit(6);
      
      if (data && data.length > 0) {
        setExclusiveContent(data);
      }
    } catch (error) {
      console.error('Error fetching exclusive content:', error);
    }
  };

  // Default fallback items
  const defaultItems = [
    {
      id: 1,
      title: 'AUTO FIT',
      subtitle: 'Self-adjusting frame technology',
      media_url: '',
      fallback: 'bg-gradient-to-br from-blue-400 to-blue-600',
      icon: '🔧'
    },
    {
      id: 2,
      title: 'FLEX MATE',
      subtitle: 'Ultimate flexibility and comfort',
      media_url: '',
      fallback: 'bg-gradient-to-br from-green-400 to-green-600',
      icon: '🤸'
    },
    {
      id: 3,
      title: 'BLUE CUT',
      subtitle: 'Advanced blue light protection',
      media_url: '',
      fallback: 'bg-gradient-to-br from-purple-400 to-purple-600',
      icon: '🛡️'
    },
    {
      id: 4,
      title: 'STYLE SYNC',
      subtitle: 'AI-powered style matching',
      media_url: '',
      fallback: 'bg-gradient-to-br from-pink-400 to-pink-600',
      icon: '✨'
    },
    {
      id: 5,
      title: 'LENS TECH',
      subtitle: 'Revolutionary lens technology',
      media_url: '',
      fallback: 'bg-gradient-to-br from-orange-400 to-orange-600',
      icon: '🔬'
    },
    {
      id: 6,
      title: 'SMART FRAME',
      subtitle: 'Connected eyewear experience',
      media_url: '',
      fallback: 'bg-gradient-to-br from-teal-400 to-teal-600',
      icon: '📱'
    }
  ];

  const exclusiveItems = exclusiveContent.length > 0 ? exclusiveContent.map((item, index) => ({
    ...item,
    icon: defaultItems[index]?.icon || '✨',
    fallback: defaultItems[index]?.fallback || 'bg-gradient-to-br from-blue-400 to-blue-600'
  })) : defaultItems;

  return (
    <motion.section
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="px-4 py-8"
    >
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-foreground mb-2">
          Exclusively at Lensshine
        </h2>
        <p className="text-muted-foreground text-sm">
          Get the perfect vision and style
        </p>
      </div>

      {/* 6-Block Grid Layout */}
      <div className="grid grid-cols-2 gap-3">
        {exclusiveItems.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="cursor-pointer"
          >
            <div 
              className={`relative aspect-square rounded-2xl overflow-hidden ${
                item.media_url ? 'bg-cover bg-center' : item.fallback
              }`}
              style={item.media_url ? { backgroundImage: `url(${item.media_url})` } : {}}
            >
              {/* Background Pattern */}
              <div className="absolute inset-0 bg-black/10" />
              
              {/* Content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-white text-center">
                {/* Icon */}
                <div className="text-3xl mb-2">
                  {item.icon}
                </div>
                
                {/* Title */}
                <h3 className="font-bold text-sm mb-1">
                  {item.title}
                </h3>
                
                {/* Description */}
                <p className="text-xs text-white/80 leading-tight">
                  {item.subtitle || item.description}
                </p>
              </div>

              {/* Hover Glow Effect */}
              <motion.div
                whileHover={{ opacity: 1 }}
                initial={{ opacity: 0 }}
                className="absolute inset-0 bg-white/20 rounded-2xl"
              />
              
              {/* Corner Accent */}
              <div className="absolute top-2 right-2 w-3 h-3 bg-white/30 rounded-full" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Learn More CTA */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.6 }}
        className="text-center mt-6"
      >
        <p className="text-muted-foreground text-sm">
          Discover innovation that's available only at Lensshine
        </p>
      </motion.div>
    </motion.section>
  );
};

export default ExclusivelyAtLensshine;