import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const CollectionsToExplore: React.FC = () => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [visibleCount, setVisibleCount] = useState(2);

  useEffect(() => {
    const updateVisible = () => {
      if (window.innerWidth < 768) {
        setVisibleCount(2);
      } else {
        setVisibleCount(3);
      }
    };
    updateVisible();
    window.addEventListener("resize", updateVisible);
    return () => window.removeEventListener("resize", updateVisible);
  }, []);

  const collections = [
    {
      id: 1,
      title: "Visionary",
      subtitle: "Progressive and bold options",
      image: "/images/collections/collection-1.jpg",
    },
    {
      id: 2,
      title: "Classic Collection",
      subtitle: "Timeless elegance",
      image: "/images/collections/collection-2.jpg",
    },
    {
      id: 3,
      title: "Sport Performance",
      subtitle: "Active lifestyle eyewear",
      image: "/images/collections/collection-3.jpg",
    },
    {
      id: 4,
      title: "Luxury Series",
      subtitle: "Premium materials & craftsmanship",
      image: "/images/collections/collection-4.jpg",
    },
    {
      id: 5,
      title: "Youth Collection",
      subtitle: "Trendy & vibrant styles",
      image: "/images/collections/collection-5.jpg",
    },
    {
      id: 6,
      title: "Professional",
      subtitle: "Business & formal wear",
      image: "/images/collections/collection-6.jpg",
    },
    {
      id: 7,
      title: "Limited Edition",
      subtitle: "Exclusive designer pieces",
      image: "/images/collections/collection-7.jpg",
    },
  ];

  const totalPages = Math.ceil(collections.length / visibleCount);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % totalPages);
    }, 5000);
    return () => clearInterval(timer);
  }, [totalPages]);

  const getVisibleCollections = () => {
    const startIndex = currentSlide * visibleCount;
    return collections.slice(startIndex, startIndex + visibleCount);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
    >
      <div className="text-center mb-8 sm:mb-10">
        <p className="section-eyebrow mb-2">Curated Editions</p>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-medium text-foreground">
          Collections to Explore
        </h2>
        <div className="vintage-divider mt-3 max-w-[160px] mx-auto">
          <span className="w-1.5 h-1.5 rotate-45 bg-primary/60 inline-block" />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
        {getVisibleCollections().map((collection) => (
          <motion.div
            key={collection.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            onClick={() => navigate("/shop")}
            className="group relative aspect-[4/5] sm:aspect-[4/3] rounded-md overflow-hidden cursor-pointer border border-border bg-secondary"
          >
            <img
              src={collection.image}
              alt={collection.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.opacity = "0";
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#19130E]/85 via-[#19130E]/20 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-[#FAF5EC]">
              <h3 className="font-serif text-lg sm:text-xl font-medium leading-tight">
                {collection.title}
              </h3>
              <p className="text-[11px] sm:text-xs text-[#E8DEC9]/85 mt-1 tracking-wide">
                {collection.subtitle}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Slide Indicators */}
      <div className="flex justify-center mt-6 gap-2">
        {Array.from({ length: totalPages }).map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            aria-label={`Collection page ${index + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              index === currentSlide
                ? "w-6 bg-primary"
                : "w-1.5 bg-border hover:bg-primary/50"
            }`}
          />
        ))}
      </div>
    </motion.section>
  );
};

export default CollectionsToExplore;
