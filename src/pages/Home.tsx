import React from 'react';
import { motion } from 'framer-motion';
import Hero from '@/components/sections/Hero';
import CollectionsToExplore from '@/components/sections/CollectionsToExplore';
import EyeglassesSection from '@/components/sections/EyeglassesSection';
import SunglassesSection from '@/components/sections/SunglassesSection';
import MovingProductRows from '@/components/sections/MovingProductRows';
import FeaturedProducts from '@/components/sections/FeaturedProducts';
import TodaysMoodLook from '@/components/sections/TodaysMoodLook';
import MostLoved from '@/components/sections/MostLoved';
import InstagramShowcase from '@/components/sections/InstagramShowcase';
import ExclusivelyAtLensshine from '@/components/sections/ExclusivelyAtLensshine';
import Newsletter from '@/components/sections/Newsletter';
import Footer from '@/components/layout/Footer';

const Home = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="min-h-screen bg-background"
    >
      {/* Hero Section */}
      <Hero />
      
      {/* Collections to Explore */}
      <CollectionsToExplore />
      
      {/* Eyeglasses Section */}
      <EyeglassesSection />
      
      {/* Sunglasses Section */}
      <SunglassesSection />
      
      {/* Moving Product Rows */}
      <MovingProductRows />
      
      {/* Featured Products */}
      <FeaturedProducts />
      
      {/* Today's Mood Look */}
      <TodaysMoodLook />
      
      {/* Most Loved */}
      <MostLoved />
      
      {/* Instagram Showcase */}
      <InstagramShowcase />
      
      {/* Exclusively at Lensshine */}
      <ExclusivelyAtLensshine />
      
      {/* Newsletter */}
      <Newsletter />
      
      {/* Footer */}
      <Footer />
    </motion.div>
  );
};

export default Home;