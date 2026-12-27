import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Compass, Feather, Shield, Sparkles, Microscope, Smartphone } from 'lucide-react';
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

  const icons = [Compass, Feather, Shield, Sparkles, Microscope, Smartphone];

  const defaultItems = [
    {
      id: 1,
      title: 'Auto Fit',
      subtitle: 'Self-adjusting frame geometry',
      media_url: '',
      numeral: '01',
    },
    {
      id: 2,
      title: 'Flex Mate',
      subtitle: 'Supple balance and all-day comfort',
      media_url: '',
      numeral: '02',
    },
    {
      id: 3,
      title: 'Blue Cut',
      subtitle: 'Subtle digital eye-strain filtration',
      media_url: '',
      numeral: '03',
    },
    {
      id: 4,
      title: 'Style Sync',
      subtitle: 'Personalized silhouette guidance',
      media_url: '',
      numeral: '04',
    },
    {
      id: 5,
      title: 'Lens Tech',
      subtitle: 'Precision multi-coated optics',
      media_url: '',
      numeral: '05',
    },
    {
      id: 6,
      title: 'Smart Frame',
      subtitle: 'Discreet connected craftsmanship',
      media_url: '',
      numeral: '06',
    }
  ];

  const exclusiveItems = exclusiveContent.length > 0 ? exclusiveContent.map((item, index) => ({
    ...item,
    numeral: String(index + 1).padStart(2, '0'),
  })) : defaultItems;

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 border-t border-border/70"
    >
      <div className="text-center mb-8 sm:mb-10">
        <p className="section-eyebrow mb-2">House Craft</p>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-medium text-foreground mb-2">
          Exclusively at Lensshine
        </h2>
        <p className="text-muted-foreground text-sm">
          Optical innovation available only from our atelier
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
        {exclusiveItems.map((item, index) => {
          const Icon = icons[index % icons.length];
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: index * 0.06 }}
              className="group relative rounded-md overflow-hidden border border-border bg-card hover:border-primary/55 transition-all duration-300"
            >
              <div
                className="relative aspect-[4/3] sm:aspect-[5/4] flex flex-col justify-between p-5 sm:p-6 bg-cover bg-center"
                style={item.media_url ? { backgroundImage: `url(${item.media_url})` } : {}}
              >
                {item.media_url && (
                  <div className="absolute inset-0 bg-[#18130F]/65" />
                )}

                <div className="relative z-10 flex items-center justify-between">
                  <div className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${
                    item.media_url
                      ? 'border-[#C7A46B]/60 text-[#D7BA85]'
                      : 'border-primary/35 bg-secondary/70 text-primary group-hover:bg-primary group-hover:text-primary-foreground'
                  }`}>
                    <Icon className="h-4 w-4" strokeWidth={1.6} />
                  </div>
                  <span className={`font-serif text-sm tracking-wider ${
                    item.media_url ? 'text-[#D7BA85]/80' : 'text-muted-foreground/70'
                  }`}>
                    {item.numeral}
                  </span>
                </div>

                <div className="relative z-10 mt-6">
                  <h3 className={`font-serif text-lg sm:text-xl font-medium mb-1 ${
                    item.media_url ? 'text-[#FAF5EC]' : 'text-foreground'
                  }`}>
                    {item.title}
                  </h3>
                  <p className={`text-xs leading-relaxed ${
                    item.media_url ? 'text-[#E8DEC9]/85' : 'text-muted-foreground'
                  }`}>
                    {item.subtitle || item.description}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
};

export default ExclusivelyAtLensshine;
