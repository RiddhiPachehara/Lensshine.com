import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const EyeglassesSection = () => {
  const navigate = useNavigate();

  const categories = [
    {
      id: 'men',
      title: 'Men',
      image: '/images/collections/men glasses.png',
    },
    {
      id: 'women',
      title: 'Women',
      image: '/images/collections/women glasses.png',
    },
    {
      id: 'kids',
      title: 'Kids',
      image: '/images/collections/kids glasses.jpg',
    },
    {
      id: 'essentials',
      title: 'Essentials',
      image: '/images/collections/l13.png',
    }
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 border-t border-border/70"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
        <div>
          <p className="section-eyebrow mb-1.5">Optical Frames</p>
          <h2 className="text-2xl sm:text-3xl font-serif font-medium text-foreground">
            Eyeglasses
          </h2>
        </div>
        <Button
          variant="outline"
          onClick={() => navigate('/shop?category=eyeglasses')}
          className="btn-ghost-neon self-start sm:self-auto rounded-sm h-9 px-5 text-xs uppercase tracking-[0.14em]"
        >
          Browse All Eyeglasses
        </Button>
      </div>

      <div className="grid grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
        {categories.map((category, index) => (
          <motion.div
            key={category.id}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: index * 0.06 }}
            onClick={() =>
              navigate(
                category.id === 'essentials'
                  ? '/shop?category=eyeglasses'
                  : `/shop?audience=${category.id}&category=eyeglasses`
              )
            }
            className="group cursor-pointer text-center"
          >
            <div className="aspect-square max-w-[160px] rounded-full overflow-hidden mb-3 mx-auto border border-border bg-secondary p-1 transition-all duration-300 group-hover:border-primary group-hover:shadow-md">
              <div className="w-full h-full rounded-full overflow-hidden">
                <img
                  src={category.image}
                  alt={category.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </div>

            <p className="font-serif text-sm sm:text-base font-medium text-foreground group-hover:text-primary transition-colors">
              {category.title}
            </p>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
};

export default EyeglassesSection;
