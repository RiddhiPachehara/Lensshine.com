import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TodaysMoodSection = () => {
  const [currentMenIndex, setCurrentMenIndex] = useState(0);
  const [currentWomenIndex, setCurrentWomenIndex] = useState(0);

  const menImages = [
    "/images/collections/today's mood/men1.png",
    "/images/collections/today's mood/men2.png",
    "/images/collections/today's mood/men3.png",
  ];

  const womenImages = [
    "/images/collections/today's mood/women1.png",
    "/images/collections/today's mood/women2.jpg",
    "/images/collections/today's mood/women3.jpg",
    "/images/collections/today's mood/women4.png",
  ];

  // Text overlays matching image counts
  const menTexts = ["CEO Look", "Casual Look", "Aesthetic Look"];
  const womenTexts = ["Boss Lady", "Casual Look", "Aesthetic Look", "Shiny Day Look"];

  useEffect(() => {
    // Single interval to sync both sliders - change every 3500ms
    const interval = setInterval(() => {
      setCurrentMenIndex(prev => (prev + 1) % menImages.length);
      setCurrentWomenIndex(prev => (prev + 1) % womenImages.length);
    }, 3500);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative py-8 bg-gradient-to-br from-black via-gray-900 to-black overflow-hidden">
      {/* Black + Grey animated grid background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="w-full h-full bg-[linear-gradient(to_right,#2f2f2f_1px,transparent_1px),linear-gradient(to_bottom,#4b4b4b_1px,transparent_1px)] bg-[length:40px_40px] opacity-20 animate-pulse" />
      </div>

      <div className="container mx-auto px-4 relative z-10 max-w-4xl">
        <motion.h2
          className="text-2xl md:text-3xl font-extrabold text-center text-gray-300 mb-6 tracking-wide select-none"
          initial={{ opacity: 0, y: -30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          Today's Mood
        </motion.h2>

        <div className="grid grid-cols-2 gap-4 md:gap-8 items-center justify-items-center">
          {/* Men's Mood */}
          <motion.div
            className="relative w-full h-[200px] md:h-[220px] flex flex-col items-center justify-center"
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <h3 className="mb-2 text-lg md:text-xl font-semibold text-gray-400 tracking-wide uppercase select-none text-center">
              Men's Mood
            </h3>

            <div className="relative w-48 h-48 md:w-56 md:h-56 flex justify-center items-center overflow-visible">
              {/* Enhanced Glow behind image - synced pulse */}
              <motion.div
                key={`glow-men-${currentMenIndex}`}
                className="absolute inset-0 rounded-[30px_15px_30px_15px] -z-10"
                style={{
                  background: 'radial-gradient(circle at center, #7c3aed, transparent 70%)',
                  filter: 'blur(30px)',
                }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ 
                  opacity: [0, 0.7, 0], 
                  scale: [0.9, 1.05, 0.9] 
                }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
              />
              <AnimatePresence mode="wait">
                <motion.div
                  key={`men-${currentMenIndex}`}
                  className="relative w-full h-full flex justify-center items-center"
                  // Appear from middle (center reveal)
                  initial={{ x: 0, opacity: 0, scale: 0.85, rotateY: 45, y: 20 }}
                  animate={{ x: 0, opacity: 1, scale: 1, rotateY: 0, y: 0 }}
                  // Exit to left
                  exit={{ x: '-100%', opacity: 0, scale: 0.85, rotateY: -45, y: 20 }}
                  transition={{ 
                    x: { type: "spring", stiffness: 300, damping: 20 },
                    opacity: { duration: 0.6 },
                    scale: { duration: 0.6 },
                    rotateY: { duration: 0.6 },
                    y: { duration: 0.6 }
                  }}
                >
                  <motion.img
                    src={menImages[currentMenIndex]}
                    alt={`Men's mood ${currentMenIndex + 1}`}
                    className="absolute inset-0 w-full h-full object-cover rounded-[30px_15px_30px_15px] shadow-lg border border-gray-700 select-none"
                  />
                  {/* Text overlay - bottom-left, transparent bg */}
                  <motion.div
                    className="absolute left-2 bottom-2 z-10"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    <p className="text-white text-xs md:text-sm font-bold uppercase tracking-wide drop-shadow-lg">
                      {menTexts[currentMenIndex]}
                    </p>
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Dots */}
            <div className="flex space-x-1 mt-2">
              {menImages.map((_, i) => (
                <motion.span
                  key={`men-dot-${i}`}
                  className={`block w-2 h-2 md:w-3 md:h-3 rounded-full cursor-pointer transition-colors ${
                    i === currentMenIndex ? 'bg-gray-400' : 'bg-gray-700'
                  }`}
                  animate={{ scale: i === currentMenIndex ? 1.4 : 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                  onClick={() => setCurrentMenIndex(i)}
                />
              ))}
            </div>
          </motion.div>

          {/* Women's Mood */}
          <motion.div
            className="relative w-full h-[200px] md:h-[220px] flex flex-col items-center justify-center"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
          >
            <h3 className="mb-2 text-lg md:text-xl font-semibold text-gray-400 tracking-wide uppercase select-none text-center">
              Women's Mood
            </h3>

            <div className="relative w-48 h-48 md:w-56 md:h-56 flex justify-center items-center overflow-visible">
              {/* Enhanced Glow behind image - synced pulse */}
              <motion.div
                key={`glow-women-${currentWomenIndex}`}
                className="absolute inset-0 rounded-[30px_15px_30px_15px] -z-10"
                style={{
                  background: 'radial-gradient(circle at center, #ec4899, transparent 70%)',
                  filter: 'blur(30px)',
                }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ 
                  opacity: [0, 0.7, 0], 
                  scale: [0.9, 1.05, 0.9] 
                }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
              />
              <AnimatePresence mode="wait">
                <motion.div
                  key={`women-${currentWomenIndex}`}
                  className="relative w-full h-full flex justify-center items-center"
                  // Appear from middle (center reveal)
                  initial={{ x: 0, opacity: 0, scale: 0.85, rotateY: 45, y: 20 }}
                  animate={{ x: 0, opacity: 1, scale: 1, rotateY: 0, y: 0 }}
                  // Exit to right
                  exit={{ x: '100%', opacity: 0, scale: 0.85, rotateY: -45, y: 20 }}
                  transition={{ 
                    x: { type: "spring", stiffness: 300, damping: 20 },
                    opacity: { duration: 0.6 },
                    scale: { duration: 0.6 },
                    rotateY: { duration: 0.6 },
                    y: { duration: 0.6 }
                  }}
                >
                  <motion.img
                    src={womenImages[currentWomenIndex]}
                    alt={`Women's mood ${currentWomenIndex + 1}`}
                    className="absolute inset-0 w-full h-full object-cover rounded-[30px_15px_30px_15px] shadow-lg border border-gray-700 select-none"
                  />
                  {/* Text overlay - bottom-left, transparent bg */}
                  <motion.div
                    className="absolute left-2 bottom-2 z-10"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    <p className="text-white text-xs md:text-sm font-bold uppercase tracking-wide drop-shadow-lg">
                      {womenTexts[currentWomenIndex]}
                    </p>
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Dots */}
            <div className="flex space-x-1 mt-2">
              {womenImages.map((_, i) => (
                <motion.span
                  key={`women-dot-${i}`}
                  className={`block w-2 h-2 md:w-3 md:h-3 rounded-full cursor-pointer transition-colors ${
                    i === currentWomenIndex ? 'bg-gray-400' : 'bg-gray-700'
                  }`}
                  animate={{ scale: i === currentWomenIndex ? 1.4 : 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                  onClick={() => setCurrentWomenIndex(i)}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default TodaysMoodSection;
