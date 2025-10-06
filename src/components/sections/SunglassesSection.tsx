import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

const SunglassesSection = () => {
  const categories = [
    {
      id: 'men',
      title: 'Men',
      image: '/images/collections/Men.png',
      gradient: 'from-orange-500 to-red-700'
    },
    {
      id: 'women',
      title: 'Women',
      image: '/images/collections/woman.jpg',
      gradient: 'from-rose-500 to-pink-700'
    },
    {
      id: 'kids',
      title: 'Kids',
      image: '/images/collections/kid.png',
      gradient: 'from-yellow-500 to-orange-700'
    },
    {
      id: 'essentials',
      title: 'Essentials',
      image: '/images/collections/l1.png',
      gradient: 'from-indigo-500 to-purple-700'
    }
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="px-4 py-8"
    >
      <h2 className="text-xl font-bold text-foreground mb-6">
        Sunglasses
      </h2>

      {/* Force 4 in a row even on mobile */}
            <div className="grid grid-cols-4 gap-4">
              {categories.map((category, index) => (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="cursor-pointer"
                >
                  {/* Category Image */}
                  <div className="w-18 h-18 sm:w-22 sm:h-22 rounded-full overflow-hidden mb-2 relative shadow-md mx-auto">
                    <img
                      src={category.image}
                      alt={category.title}
                      className="w-full h-full object-cover"
                    />
                    {/* Hover Glow Effect */}
                    <motion.div
                      whileHover={{ opacity: 1 }}
                      initial={{ opacity: 0 }}
                      className="absolute inset-0 bg-white/20 rounded-full"
                    />
                  </div>
                  
                  {/* Category Title */}
                  <p className="text-center text-xs sm:text-sm font-medium text-foreground">
                    {category.title}
                  </p>
                </motion.div>
              ))}
            </div>
      {/* Browse Button */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="mt-6 text-center"
      >
        <Button variant="outline" className="btn-ghost-neon">
          Browse All Sunglasses
        </Button>
      </motion.div>
    </motion.section>
  );
};

export default SunglassesSection;
