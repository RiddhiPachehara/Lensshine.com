import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { formatINR } from '@/lib/currency';

const FeaturedProducts = () => {
  const navigate = useNavigate();
  const videoRef1 = useRef<HTMLVideoElement>(null);
  const videoRef2 = useRef<HTMLVideoElement>(null);
  const [featuredContent, setFeaturedContent] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    fetchFeaturedContent();
    fetchFeaturedProducts();
  }, []);

  const fetchFeaturedContent = async () => {
    try {
      const { data } = await supabase
        .from('section_content')
        .select('*')
        .eq('section_type', 'featured_products')
        .eq('is_active', true)
        .order('position')
        .limit(4);

      if (data) {
        setFeaturedContent(data);
      }
    } catch (error) {
      console.error('Error fetching featured content:', error);
    }
  };

  const fetchFeaturedProducts = async () => {
    try {
      const { data } = await supabase
        .from('products')
        .select(`
          *,
          product_images(path, position)
        `)
        .eq('featured', true)
        .limit(4);

      if (data) {
        setProducts(data);
      }
    } catch (error) {
      console.error('Error fetching featured products:', error);
    }
  };

  const featuredItems = [
    ...featuredContent.map(item => ({
      id: item.id,
      name: item.title,
      description: item.subtitle,
      media_url: item.media_url,
      media_type: item.media_type,
      price: null,
      link_url: item.link_url
    })),
    ...products.map(product => {
      const sortedImages = product.product_images?.sort((a: any, b: any) => a.position - b.position) || [];
      const firstImage = sortedImages[0]?.path || 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=400';
      return {
        id: product.id,
        name: product.name,
        description: product.description,
        media_url: firstImage,
        media_type: 'image',
        price: formatINR(product.price),
        link_url: `/product/${product.id}`
      };
    })
  ].slice(0, 4);

  const defaultProducts = [
    {
      id: 1,
      name: 'RICKER',
      description: 'Premium eyeglasses with advanced features',
      media_url: '',
      fallbackImage: 'bg-gradient-to-br from-[#3D2F24] to-[#1E1712]',
      price: formatINR(299)
    },
    {
      id: 2,
      name: 'COMMANDER',
      description: 'Executive frames with timeless presence',
      media_url: '',
      fallbackImage: 'bg-gradient-to-br from-[#2B2622] to-[#14110F]',
      price: formatINR(399)
    }
  ];

  const featuredProducts = featuredItems.length > 0 ? featuredItems : defaultProducts;

  const toggleVideo = (videoRef: React.RefObject<HTMLVideoElement>) => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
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
        <p className="section-eyebrow mb-2">Atelier Spotlight</p>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-medium text-foreground mb-2">
          Featured Products
        </h2>
        <p className="text-muted-foreground text-sm">
          Hand-selected silhouettes from our current showcase
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {featuredProducts.map((product, index) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: index * 0.08 }}
            className="group relative rounded-md overflow-hidden cursor-pointer border border-border bg-secondary"
            onClick={() => product.link_url && navigate(product.link_url)}
          >
            <div className="aspect-[3/4] relative overflow-hidden">
              {product.media_url ? (
                product.media_type === 'video' ? (
                  <video
                    ref={index === 0 ? videoRef1 : videoRef2}
                    className="absolute inset-0 w-full h-full object-cover"
                    muted
                    loop
                    playsInline
                  >
                    <source src={product.media_url} type="video/mp4" />
                  </video>
                ) : (
                  <img
                    src={product.media_url}
                    alt={product.name}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )
              ) : (
                <div className={`absolute inset-0 ${product.fallbackImage || 'bg-gradient-to-br from-[#3D2F24] to-[#1E1712]'}`} />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#16110D]/85 via-[#16110D]/15 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-4 text-[#FAF5EC]">
                <h3 className="font-serif text-lg sm:text-xl font-medium mb-1 leading-tight">
                  {product.name}
                </h3>
                <p className="text-[11px] sm:text-xs text-[#E8DEC9]/80 mb-2 line-clamp-2">
                  {product.description}
                </p>
                {product.price && (
                  <div className="text-sm font-medium text-[#D7BA85] tabular-nums">
                    {product.price}
                  </div>
                )}
              </div>

              {product.media_url && product.media_type === 'video' && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleVideo(index === 0 ? videoRef1 : videoRef2);
                  }}
                  className="absolute top-3 right-3 h-8 w-8 rounded-full bg-[#16110D]/50 hover:bg-[#16110D]/75 text-[#FAF5EC] border border-[#FAF5EC]/20"
                >
                  <Play className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="text-center mt-8">
        <Button
          className="btn-neon rounded-sm h-10 px-8 text-xs uppercase tracking-[0.16em]"
          onClick={() => window.location.href = '/shop'}
        >
          View All Products
        </Button>
      </div>
    </motion.section>
  );
};

export default FeaturedProducts;
