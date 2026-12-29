import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const Hero = () => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [banners, setBanners] = useState<any[]>([]);

  // Default slides fallback (vintage-luxury palette)
  const defaultSlides = [
    {
      id: 1,
      eyebrow: "Atelier Edition",
      title: "Audio Smart Glasses",
      subtitle: "Modern acoustic engineering wrapped in timeless silhouettes.",
      features: ["Integrated Audio", "Wireless Connectivity", "Subtle Smart Controls", "All-Day Battery"],
      bgColor: "from-[#251C16] via-[#3A2B20] to-[#1A1512]"
    },
    {
      id: 2,
      eyebrow: "Heritage Collection",
      title: "Signature Eyewear",
      subtitle: "Hand-finished frames crafted for lasting comfort and poise.",
      features: ["Premium Acetate", "Refined Hinges", "Balanced Weight", "Limited Runs"],
      bgColor: "from-[#1F1A17] via-[#35291E] to-[#151210]"
    },
    {
      id: 3,
      eyebrow: "Optical Studio",
      title: "Prescription Ready",
      subtitle: "Tailored lenses engineered for effortless visual clarity.",
      features: ["Custom Prescription", "Anti-Reflective Coat", "UV400 Shield", "Precision Fit"],
      bgColor: "from-[#221E1B] via-[#3B3025] to-[#161311]"
    }
  ];

  useEffect(() => {
    fetchHeroBanners();
  }, []);

  const fetchHeroBanners = async () => {
    try {
      const { data } = await supabase
        .from('hero_banners')
        .select('*')
        .eq('is_active', true)
        .order('position')
        .limit(3);

      if (data && data.length > 0) {
        setBanners(data);
      }
    } catch (error) {
      console.error('Error fetching hero banners:', error);
    }
  };

  const slides = banners.length > 0 ? banners.map((banner, index) => ({
    id: banner.id,
    eyebrow: defaultSlides[index]?.eyebrow || "Lensshine Atelier",
    title: banner.title || defaultSlides[index]?.title || "Lensshine",
    subtitle: banner.subtitle || defaultSlides[index]?.subtitle || "Perfect vision awaits",
    image_url: banner.image_url,
    link_url: banner.link_url,
    features: defaultSlides[index]?.features || ["Premium Quality", "Refined Design", "Comfort Fit", "UV Protection"],
    bgColor: defaultSlides[index]?.bgColor || "from-[#251C16] via-[#3A2B20] to-[#1A1512]"
  })) : defaultSlides;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <section className="relative h-[74vh] min-h-[480px] max-h-[680px] w-full overflow-hidden bg-[#1A1512]">
      {/* Background Slider */}
      <div className="absolute inset-0 pointer-events-none">
        {slides.map((slide, index) => (
          <motion.div
            key={slide.id}
            initial={{ opacity: 0 }}
            animate={{
              opacity: index === currentSlide ? 1 : 0,
              scale: index === currentSlide ? 1 : 1.03,
            }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className={`absolute inset-0 pointer-events-none ${slide.image_url
              ? 'bg-cover bg-center'
              : `bg-gradient-to-br ${slide.bgColor}`
            }`}
            style={slide.image_url ? { backgroundImage: `url(${slide.image_url})` } : {}}
          >
            {/* Subtle vintage vignette for crisp legibility over photography */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#14100D]/80 via-[#14100D]/35 to-[#14100D]/25 pointer-events-none" />
          </motion.div>
        ))}
      </div>

      {/* Subtle brass inner frame border on larger screens */}
      <div className="hidden sm:block absolute inset-4 md:inset-6 border border-[#C7A46B]/25 pointer-events-none z-10" />

      {/* Hero Content */}
      <div className="relative z-30 flex flex-col items-center justify-center h-full px-6 text-center text-[#F6EFE2]">
        <motion.div
          key={currentSlide}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="max-w-xl mx-auto"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="w-8 h-px bg-[#C7A46B]/70" />
            <span className="text-[11px] uppercase tracking-[0.26em] text-[#D7BA85] font-medium">
              {slides[currentSlide].eyebrow}
            </span>
            <span className="w-8 h-px bg-[#C7A46B]/70" />
          </div>

          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-medium leading-[1.1] tracking-tight mb-4 text-[#FAF5EC]">
            {slides[currentSlide].title}
          </h1>

          <p className="text-sm sm:text-base md:text-lg mb-7 text-[#E8DEC9]/90 font-light max-w-md mx-auto leading-relaxed">
            {slides[currentSlide].subtitle}
          </p>

          {/* Subtle Feature Line */}
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mb-8 text-[11px] uppercase tracking-[0.14em] text-[#E8DEC9]/80">
            {slides[currentSlide].features.map((feature, index) => (
              <span key={index} className="inline-flex items-center gap-2">
                {index > 0 && <span className="w-1 h-1 rounded-full bg-[#C7A46B]/70" />}
                {feature}
              </span>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 relative z-30 pointer-events-auto">
            <Button
              type="button"
              className="bg-[#C7A46B] hover:bg-[#D4B580] text-[#1C1611] border border-[#C7A46B] rounded-sm px-8 h-11 text-xs uppercase tracking-[0.18em] font-semibold w-full sm:w-auto transition-colors cursor-pointer"
              onClick={() => {
                const target = (slides[currentSlide] as any).link_url?.trim();
                if (target && /^https?:\/\//i.test(target)) {
                  window.open(target, '_blank', 'noopener,noreferrer');
                } else if (target) {
                  navigate(target);
                } else {
                  navigate('/shop');
                }
              }}
            >
              Shop Collection
            </Button>
            <Button
              type="button"
              variant="outline"
              className="bg-transparent hover:bg-[#F6EFE2]/10 text-[#FAF5EC] border border-[#FAF5EC]/50 hover:border-[#C7A46B] rounded-sm px-8 h-11 text-xs uppercase tracking-[0.18em] font-medium w-full sm:w-auto transition-colors cursor-pointer"
              onClick={() => {
                const el = document.getElementById('collections-section');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                } else {
                  navigate('/shop');
                }
              }}
            >
              Explore Lookbook
            </Button>
          </div>
        </motion.div>
      </div>

      {/* Navigation Arrows */}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={prevSlide}
        className="hidden sm:flex absolute left-6 md:left-9 top-1/2 -translate-y-1/2 z-30 h-10 w-10 rounded-full border border-[#F6EFE2]/25 bg-[#14100D]/25 text-[#F6EFE2] hover:bg-[#14100D]/55 hover:border-[#C7A46B]/70 hover:text-[#D7BA85]"
        aria-label="Previous slide"
      >
        <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={nextSlide}
        className="hidden sm:flex absolute right-6 md:right-9 top-1/2 -translate-y-1/2 z-30 h-10 w-10 rounded-full border border-[#F6EFE2]/25 bg-[#14100D]/25 text-[#F6EFE2] hover:bg-[#14100D]/55 hover:border-[#C7A46B]/70 hover:text-[#D7BA85]"
        aria-label="Next slide"
      >
        <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
      </Button>

      {/* Slide Indicators */}
      <div className="absolute bottom-6 sm:bottom-9 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              index === currentSlide
                ? 'w-7 bg-[#C7A46B]'
                : 'w-1.5 bg-[#F6EFE2]/45 hover:bg-[#F6EFE2]/75'
            }`}
          />
        ))}
      </div>
    </section>
  );
};

export default Hero;
