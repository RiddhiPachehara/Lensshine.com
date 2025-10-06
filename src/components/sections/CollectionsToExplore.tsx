// src/components/CollectionsToExplore.tsx
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

const CollectionsToExplore: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [visibleCount, setVisibleCount] = useState(2); // default = mobile

  // Detect screen size for responsive slides (2 mobile / 3 desktop)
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

  // Collections data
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

  // Auto-slide
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % totalPages);
    }, 4000);
    return () => clearInterval(timer);
  }, [totalPages]);

  const getVisibleCollections = () => {
    const startIndex = currentSlide * visibleCount;
    return collections.slice(startIndex, startIndex + visibleCount);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="px-4 py-8"
    >
      <h2 className="text-xl font-bold text-foreground mb-6">
        Collections to Explore
      </h2>

      <div className="relative overflow-hidden rounded-2xl h-64 flex gap-4">
        {getVisibleCollections().map((collection) => (
          <motion.div
            key={collection.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="flex-1 rounded-xl relative overflow-hidden cursor-pointer bg-black"
          >
            {/* Image */}
            <img
              src={collection.image}
              alt={collection.title}
              className="w-full h-full object-cover md:object-contain"
            />

            {/* Overlay */}
            <div className="absolute inset-0 bg-black/30" />

            {/* Content */}
            <div className="absolute inset-0 flex flex-col justify-end p-4 text-white">
              <h3 className="font-bold text-lg">{collection.title}</h3>
              <p className="text-sm text-white/80 mt-1">
                {collection.subtitle}
              </p>
            </div>

            {/* Hover Effect */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="absolute inset-0 bg-gradient-to-t from-brand-primary/20 to-transparent opacity-0 hover:opacity-100 transition-opacity"
            />
          </motion.div>
        ))}
      </div>

      {/* Slide Indicators */}
      <div className="flex justify-center mt-4 gap-2">
        {Array.from({ length: totalPages }).map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentSlide ? "bg-brand-primary" : "bg-muted"
            }`}
          />
        ))}
      </div>
    </motion.section>
  );
};

export default CollectionsToExplore;
