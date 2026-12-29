import React, { useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const CollectionsToExplore: React.FC = () => {
  const navigate = useNavigate();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const pausedUntilRef = useRef<number>(0);
  const isHoveredRef = useRef<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);
  const dragStartXRef = useRef<number>(0);
  const dragStartScrollLeftRef = useRef<number>(0);
  const movedDuringDragRef = useRef<boolean>(false);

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

  // Duplicate list once so auto-scroll & manual scroll wrap seamlessly
  const loopItems = [...collections, ...collections];

  const pauseTemporarily = useCallback((ms = 2400) => {
    pausedUntilRef.current = Date.now() + ms;
  }, []);

  // Gentle requestAnimationFrame auto-scroll that coexists with manual scroll/swipe/drag
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    let lastTime = performance.now();
    const pixelsPerSecond = 34; // calm, moderate luxury speed

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const isPaused =
        isHoveredRef.current ||
        isDraggingRef.current ||
        Date.now() < pausedUntilRef.current;

      if (!isPaused && el) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          el.scrollLeft += pixelsPerSecond * dt;
          if (el.scrollLeft >= halfWidth) {
            el.scrollLeft -= halfWidth;
          }
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Wrap cleanly during manual scrolling as well
  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const halfWidth = el.scrollWidth / 2;
    if (halfWidth <= 0) return;

    if (el.scrollLeft >= halfWidth) {
      el.scrollLeft -= halfWidth;
    } else if (el.scrollLeft <= 0 && isDraggingRef.current) {
      el.scrollLeft += halfWidth;
    }
  };

  // Mouse drag-to-scroll on desktop
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") {
      pauseTemporarily(2800);
      return;
    }
    const el = scrollerRef.current;
    if (!el) return;
    isDraggingRef.current = true;
    movedDuringDragRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartScrollLeftRef.current = el.scrollLeft;
    pauseTemporarily(3000);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const el = scrollerRef.current;
    if (!el) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 6) {
      movedDuringDragRef.current = true;
    }
    el.scrollLeft = dragStartScrollLeftRef.current - dx;
  };

  const handlePointerUpOrLeave = () => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      pauseTemporarily(2400);
    }
  };

  const scrollByCard = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    pauseTemporarily(3200);
    const amount = Math.max(260, Math.round(el.clientWidth * 0.6));
    el.scrollBy({ left: direction * amount, behavior: "smooth" });
  };

  return (
    <motion.section
      id="collections-section"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 scroll-mt-24"
    >
      <div className="flex items-end justify-between gap-4 mb-8 sm:mb-10">
        <div className="text-left">
          <p className="section-eyebrow mb-2">Curated Editions</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-medium text-foreground">
            Collections to Explore
          </h2>
        </div>

        {/* Manual navigation arrows */}
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => scrollByCard(-1)}
            className="h-9 w-9 rounded-full border-border bg-card hover:border-primary/60"
            aria-label="Scroll collections left"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => scrollByCard(1)}
            className="h-9 w-9 rounded-full border-border bg-card hover:border-primary/60"
            aria-label="Scroll collections right"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
          </Button>
        </div>
      </div>

      {/* Scrollable Container (Auto + Touch Swipe + Trackpad + Mouse Drag) */}
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
          handlePointerUpOrLeave();
        }}
        onWheel={() => pauseTemporarily(2600)}
        onTouchStart={() => pauseTemporarily(3000)}
        onTouchEnd={() => pauseTemporarily(2400)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrLeave}
        className="flex gap-4 sm:gap-5 overflow-x-auto scrollbar-hide pb-2 cursor-grab active:cursor-grabbing select-none touch-pan-x"
      >
        {loopItems.map((collection, idx) => (
          <div
            key={`${collection.id}-${idx}`}
            onClick={() => {
              if (movedDuringDragRef.current) return;
              navigate("/shop");
            }}
            className="group relative flex-shrink-0 w-[68vw] sm:w-[270px] md:w-[300px] lg:w-[320px] aspect-[4/5] sm:aspect-[4/3] rounded-md overflow-hidden cursor-pointer border border-border bg-secondary"
          >
            <img
              src={collection.image}
              alt={collection.title}
              draggable={false}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.opacity = "0";
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#19130E]/85 via-[#19130E]/20 to-transparent pointer-events-none" />

            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-[#FAF5EC] pointer-events-none">
              <h3 className="font-serif text-lg sm:text-xl font-medium leading-tight">
                {collection.title}
              </h3>
              <p className="text-[11px] sm:text-xs text-[#E8DEC9]/85 mt-1 tracking-wide">
                {collection.subtitle}
              </p>
            </div>
          </div>
        ))}
      </div>
    </motion.section>
  );
};

export default CollectionsToExplore;
