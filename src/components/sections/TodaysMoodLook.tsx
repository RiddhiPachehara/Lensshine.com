import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

interface MoodLook {
  img: string;
  label: string;
}

interface SpotlightCarouselProps {
  title: string;
  eyebrow: string;
  looks: MoodLook[];
  initialDelayMs?: number;
  intervalMs?: number;
  onNavigateShop: () => void;
}

const SpotlightCarousel: React.FC<SpotlightCarouselProps> = ({
  title,
  eyebrow,
  looks,
  initialDelayMs = 0,
  intervalMs = 3600,
  onNavigateShop,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let intervalId: ReturnType<typeof setInterval> | undefined;
    const timeoutId = setTimeout(() => {
      intervalId = setInterval(() => {
        setActiveIndex((prev) => (prev + 1) % looks.length);
      }, intervalMs);
    }, initialDelayMs);

    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [isPaused, looks.length, intervalMs, initialDelayMs]);

  const getRelativePosition = (index: number): -1 | 0 | 1 => {
    const total = looks.length;
    const diff = (index - activeIndex + total) % total;
    if (diff === 0) return 0;
    if (diff === 1) return 1;
    return -1;
  };

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      {/* Row Header */}
      <div className="flex items-end justify-between mb-6 border-b border-[#C7A46B]/25 pb-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#C7A46B] mb-1">
            {eyebrow}
          </p>
          <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#FAF5EC]">
            {title}
          </h3>
        </div>
        <button
          type="button"
          onClick={onNavigateShop}
          className="text-[11px] uppercase tracking-[0.16em] text-[#E8DEC9]/80 hover:text-[#D7BA85] transition-colors pb-0.5"
        >
          Explore All →
        </button>
      </div>

      {/* Choreographed 3-Card Sculptural Spotlight Stage */}
      <div className="relative w-full h-[270px] sm:h-[330px] md:h-[380px] overflow-hidden flex items-center justify-center">
        {looks.map((look, index) => {
          const pos = getRelativePosition(index);
          const isCenter = pos === 0;

          return (
            <motion.button
              key={`${title}-${look.label}`}
              type="button"
              onClick={() => (isCenter ? onNavigateShop() : setActiveIndex(index))}
              initial={false}
              animate={{
                x: pos === 0 ? '0%' : pos === 1 ? '82%' : '-82%',
                scale: isCenter ? 1 : 0.84,
                opacity: isCenter ? 1 : 0.58,
                rotateY: pos === 0 ? 0 : pos === 1 ? -8 : 8,
              }}
              transition={{
                duration: 0.9,
                ease: [0.32, 0.72, 0, 1],
              }}
              style={{
                zIndex: isCenter ? 20 : 10,
                transformPerspective: 900,
              }}
              className={`group absolute w-[190px] sm:w-[235px] md:w-[275px] aspect-[3/4] rounded-[28px_10px_28px_10px] overflow-hidden bg-[#221C17] border transition-colors duration-500 text-left focus:outline-none ${
                isCenter
                  ? 'border-[#C7A46B]/80 shadow-[0_22px_50px_-14px_rgba(0,0,0,0.75)] cursor-pointer'
                  : 'border-[#C7A46B]/25 shadow-md hover:opacity-80 cursor-pointer'
              }`}
              aria-label={isCenter ? `Explore ${look.label}` : `Focus ${look.label}`}
            >
              <img
                src={look.img}
                alt={`${title} – ${look.label}`}
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              {/* Subtle Editorial Scrim */}
              <div
                className={`absolute inset-0 transition-opacity duration-500 bg-gradient-to-t from-[#130F0C]/90 via-[#130F0C]/15 to-transparent ${
                  isCenter ? 'opacity-100' : 'opacity-75'
                }`}
              />

              {/* Corner Numeral */}
              <span
                className={`absolute top-3.5 right-4 font-serif text-xs tracking-[0.2em] transition-opacity duration-500 ${
                  isCenter ? 'text-[#D7BA85] opacity-100' : 'text-[#E8DEC9]/60 opacity-0'
                }`}
              >
                0{index + 1} / 0{looks.length}
              </span>

              {/* Label */}
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-center">
                <p
                  className={`font-serif tracking-wide transition-all duration-500 ${
                    isCenter
                      ? 'text-lg sm:text-xl text-[#FAF5EC] translate-y-0'
                      : 'text-sm sm:text-base text-[#E8DEC9]/80 translate-y-1'
                  }`}
                >
                  {look.label}
                </p>
                <div
                  className={`mx-auto mt-1.5 h-px bg-[#C7A46B] transition-all duration-500 ${
                    isCenter ? 'w-10 opacity-100' : 'w-0 opacity-0'
                  }`}
                />
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Minimal Brass Step Indicators */}
      <div className="flex items-center justify-center gap-2 mt-5">
        {looks.map((look, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={`dot-${look.label}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show ${look.label}`}
              className={`h-1 rounded-full transition-all duration-500 ${
                isActive
                  ? 'w-8 bg-[#C7A46B]'
                  : 'w-2 bg-[#C7A46B]/30 hover:bg-[#C7A46B]/60'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};

const TodaysMoodSection = () => {
  const navigate = useNavigate();

  const menLooks: MoodLook[] = [
    { img: "/images/collections/today's mood/men1.png", label: "CEO Look" },
    { img: "/images/collections/today's mood/men2.png", label: "Casual Wear" },
    { img: "/images/collections/today's mood/men3.png", label: "Athletic Look" },
  ];

  const womenLooks: MoodLook[] = [
    { img: "/images/collections/today's mood/women1.png", label: "Boss Lady" },
    { img: "/images/collections/today's mood/women2.jpg", label: "Glam Queen" },
    { img: "/images/collections/today's mood/women3.jpg", label: "Athletic Look" },
  ];

  return (
    <section className="relative py-14 sm:py-20 bg-[#1B1612] border-y border-[#C7A46B]/20 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          className="text-center mb-10 sm:mb-14"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#C7A46B] mb-2">
            Editorial Lookbook
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#FAF5EC]">
            Today&apos;s Mood <span className="italic text-[#D7BA85]">Look</span>
          </h2>
          <p className="mt-3 text-[#C9BDA9] text-sm max-w-md mx-auto">
            Discover a curated silhouette for every hour, setting, and mood.
          </p>
        </motion.div>

        <div className="space-y-14 sm:space-y-20">
          <SpotlightCarousel
            title="Men's Mood"
            eyebrow="Tailored Perspectives"
            looks={menLooks}
            initialDelayMs={0}
            intervalMs={3600}
            onNavigateShop={() => navigate('/shop')}
          />
          <SpotlightCarousel
            title="Women's Mood"
            eyebrow="Refined Statements"
            looks={womenLooks}
            initialDelayMs={1800}
            intervalMs={3600}
            onNavigateShop={() => navigate('/shop')}
          />
        </div>
      </div>
    </section>
  );
};

export default TodaysMoodSection;
