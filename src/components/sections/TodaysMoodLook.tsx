import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TodaysMoodSection = () => {
  const [menScrollX, setMenScrollX] = useState(0);
  const [womenScrollX, setWomenScrollX] = useState(0);

  const menImages = [
    "/images/collections/today's mood/men1.png",
    "/images/collections/today's mood/men2.png",
    "/images/collections/today's mood/men3.png",
  ];

  const womenImages = [
    "/images/collections/today's mood/women1.png",
    "/images/collections/today's mood/women2.jpg",
    "/images/collections/today's mood/women3.jpg",
  ];

  const menTexts = ["CEO Look", "Casual Wear", "Athletic Look"];
  const womenTexts = ["Boss Lady", "Glam Queen", "Athletic Look"];

  const cardWidth = 160; // Approximate card width including margins
  const menTotalWidth = menImages.length * cardWidth;
  const womenTotalWidth = womenImages.length * cardWidth;

  useEffect(() => {
    const menInterval = setInterval(() => {
      setMenScrollX(prev => (prev - cardWidth) % -menTotalWidth);
    }, 3000);

    const womenInterval = setInterval(() => {
      setWomenScrollX(prev => (prev - cardWidth) % -womenTotalWidth);
    }, 3000);

    return () => {
      clearInterval(menInterval);
      clearInterval(womenInterval);
    };
  }, [menTotalWidth, womenTotalWidth]);

  const renderCarousel = (images, texts, scrollX, setScrollX, totalWidth, isMen) => {
    const duplicatedImages = [...images, ...images];
    const duplicatedTexts = [...texts, ...texts];

    return (
      <div className="relative overflow-hidden w-full h-[220px] md:h-[260px] flex items-center">
        <motion.div
          className="flex whitespace-nowrap"
          animate={{ x: scrollX }}
          transition={{
            x: {
              type: "spring",
              stiffness: 300,
              damping: 30,
              repeat: Infinity,
              repeatType: "loop",
              repeatDelay: 0,
            },
          }}
        >
          {duplicatedImages.map((img, index) => (
            <motion.div
              key={`${isMen ? 'men' : 'women'}-${index}`}
              className="flex-shrink-0 w-[140px] md:w-[180px] h-[200px] md:h-[240px] mx-2 flex flex-col items-center justify-center"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="relative w-full h-[160px] md:h-[200px] rounded-[30px_15px_30px_15px] overflow-hidden shadow-lg border border-gray-700">
                <motion.img
                  src={img}
                  alt={`${isMen ? "Men's" : "Women's"} ${texts[index % texts.length]}`}
                  className="w-full h-full object-cover"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6 }}
                />
                <motion.div
                  className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                />
                <motion.div
                  className="absolute bottom-2 left-2 right-2"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  <p className="text-white text-xs md:text-sm font-bold uppercase tracking-wide drop-shadow-lg text-center">
                    {texts[index % texts.length]}
                  </p>
                </motion.div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    );
  };

  return (
    <section className="relative py-8 md:py-12 bg-gradient-to-br from-black via-gray-900 to-black overflow-hidden">
      {/* Black + Grey animated grid background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="w-full h-full bg-[linear-gradient(to_right,#2f2f2f_1px,transparent_1px),linear-gradient(to_bottom,#4b4b4b_1px,transparent_1px)] bg-[length:40px_40px] opacity-20 animate-pulse" />
      </div>

      <div className="container mx-auto px-4 relative z-10 max-w-6xl">
        <motion.div
          className="text-center mb-8 md:mb-12"
          initial={{ opacity: 0, y: -30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <h2 className="text-2xl md:text-4xl font-extrabold text-gray-300 tracking-wide select-none inline-block">
            Today's Mood
          </h2>
          <span className="text-2xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 ml-2">
            Look
          </span>
          <p className="mt-4 text-gray-400 text-sm md:text-base font-light">
            Discover every look, for every style.
          </p>
        </motion.div>

        {/* Men's Section */}
        <motion.section
          className="mb-12 md:mb-16"
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-6 md:mb-8">
            <h3 className="text-xl md:text-2xl font-semibold text-gray-400 tracking-wide uppercase select-none">
              Men's Mood
            </h3>
            <motion.button
              className="px-4 py-2 text-sm font-medium text-gray-300 border border-gray-600 rounded-full hover:bg-gray-800 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Explore All
            </motion.button>
          </div>
          {renderCarousel(menImages, menTexts, menScrollX, setMenScrollX, menTotalWidth, true)}
        </motion.section>

        {/* Women's Section */}
        <motion.section
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-6 md:mb-8">
            <h3 className="text-xl md:text-2xl font-semibold text-gray-400 tracking-wide uppercase select-none">
              Women's Mood
            </h3>
            <motion.button
              className="px-4 py-2 text-sm font-medium text-gray-300 border border-gray-600 rounded-full hover:bg-gray-800 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Explore All
            </motion.button>
          </div>
          {renderCarousel(womenImages, womenTexts, womenScrollX, setWomenScrollX, womenTotalWidth, false)}
        </motion.section>
      </div>
    </section>
  );
};

export default TodaysMoodSection;
