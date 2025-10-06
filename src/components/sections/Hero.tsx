import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const Hero = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [banners, setBanners] = useState<any[]>([]);
  
  // Default slides fallback
  const defaultSlides = [
    {
      id: 1,
      title: "AUDIO SMART GLASSES",
      subtitle: "Experience the future of eyewear",
      features: ["🔊 Audio integrated", "📱 Connectivity", "⚡ Smart features", "📺 Built-in display", "🔋 Long battery"],
      bgColor: "from-teal-600 to-teal-800"
    },
    {
      id: 2,
      title: "PREMIUM COLLECTION",
      subtitle: "Discover luxury eyewear",
      features: ["✨ Premium materials", "🎨 Exclusive designs", "💎 Luxury finish", "🏆 Award winning", "🌟 Limited edition"],
      bgColor: "from-purple-600 to-purple-800"
    },
    {
      id: 3,
      title: "PRESCRIPTION READY",
      subtitle: "Your perfect vision awaits",
      features: ["👁️ Custom prescription", "🔬 Advanced lenses", "📐 Perfect fit", "🛡️ UV protection", "💯 Quality assured"],
      bgColor: "from-blue-600 to-blue-800"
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
    title: banner.title || defaultSlides[index]?.title || "LENSSHINE",
    subtitle: banner.subtitle || defaultSlides[index]?.subtitle || "Perfect vision awaits",
    image_url: banner.image_url,
    link_url: banner.link_url,
    features: defaultSlides[index]?.features || ["✨ Premium quality", "🎨 Stylish design", "💎 Luxury finish", "🏆 Award winning", "🌟 Limited edition"],
    bgColor: defaultSlides[index]?.bgColor || "from-blue-600 to-blue-800"
  })) : defaultSlides;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="relative h-screen overflow-hidden"
    >
      {/* Background Slider */}
      <div className="absolute inset-0">
        {slides.map((slide, index) => (
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ 
              opacity: index === currentSlide ? 1 : 0,
              scale: index === currentSlide ? 1 : 1.1 
            }}
            transition={{ duration: 0.8 }}
            className={`absolute inset-0 ${slide.image_url 
              ? 'bg-cover bg-center' 
              : `bg-gradient-to-br ${slide.bgColor}`
            }`}
            style={slide.image_url ? { backgroundImage: `url(${slide.image_url})` } : {}}
          >
            {slide.image_url && <div className="absolute inset-0 bg-black/40" />}
          </motion.div>
        ))}
      </div>

      {/* Hero Content */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-4 text-center text-white">
        <motion.div
          key={currentSlide}
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-md mx-auto"
        >
          {/* Smart Glasses Visual */}
          <div className="mb-8">
            <motion.div
              animate={{ rotateY: [0, 10, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="w-32 h-16 mx-auto bg-black/30 rounded-xl border border-white/20 relative"
            >
              <div className="absolute inset-2 bg-gradient-to-r from-neon-green/20 to-neon-blue/20 rounded-lg" />
              <div className="absolute top-1/2 left-1/4 w-2 h-2 bg-neon-green rounded-full animate-pulse" />
              <div className="absolute top-1/2 right-1/4 w-2 h-2 bg-neon-blue rounded-full animate-pulse" />
            </motion.div>
          </div>

          <h1 className="text-3xl font-bold mb-2">
            {slides[currentSlide].title}
          </h1>
          <p className="text-lg mb-6 text-white/80">
            {slides[currentSlide].subtitle}
          </p>

          {/* Features */}
          <div className="grid grid-cols-2 gap-2 mb-8 text-xs">
            {slides[currentSlide].features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                className="bg-white/10 rounded-lg px-3 py-2 backdrop-blur-sm"
              >
                {feature}
              </motion.div>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col gap-3">
            <Button 
              className="btn-neon shock-pulse w-full"
              onClick={() => window.location.href = '/shop'}
            >
              Shop Now
            </Button>
            <Button 
              variant="outline" 
              className="btn-ghost-neon w-full"
              onClick={() => window.location.href = '/shop'}
            >
              Explore Collections
            </Button>
          </div>
        </motion.div>
      </div>

      {/* Navigation Arrows */}
      <Button
        variant="ghost"
        size="icon"
        onClick={prevSlide}
        className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:bg-white/10"
      >
        <ChevronLeft className="h-6 w-6" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={nextSlide}
        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:bg-white/10"
      >
        <ChevronRight className="h-6 w-6" />
      </Button>

      {/* Slide Indicators */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentSlide ? 'bg-white' : 'bg-white/30'
            }`}
          />
        ))}
      </div>
    </motion.section>
  );
};

export default Hero;