import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';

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

  // Combine content and products, prioritizing content first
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
        price: `₹${product.price}`,
        link_url: `/product/${product.id}`
      };
    })
  ].slice(0, 4);

  // Fallback if no content
  const defaultProducts = [
    {
      id: 1,
      name: 'RICKER',
      description: 'Premium eyeglasses with advanced features',
      media_url: '',
      fallbackImage: 'bg-gradient-to-br from-amber-400 to-orange-600',
      price: '₹299'
    },
    {
      id: 2,
      name: 'COMMANDER',
      description: 'Professional sunglasses for executives',
      media_url: '',
      fallbackImage: 'bg-gradient-to-br from-gray-800 to-black',
      price: '₹399'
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
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="px-4 py-8"
    >
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-foreground mb-2">
          Featured Products
        </h2>
        <p className="text-muted-foreground text-sm">
          Discover our products through video
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {featuredProducts.map((product, index) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.2 }}
            className="relative rounded-2xl overflow-hidden cursor-pointer product-card"
            onClick={() => product.link_url && navigate(product.link_url)}
          >
            {/* Media Container */}
            <div className="aspect-[3/4] relative">
              {/* Media Content */}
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
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )
              ) : (
                <div className={`absolute inset-0 ${product.fallbackImage || 'bg-gradient-to-br from-amber-400 to-orange-600'}`} />
              )}

              {/* Overlay Gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              
              {/* Product Info */}
              <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                <h3 className="text-lg font-bold mb-1">
                  {product.name}
                </h3>
                <p className="text-xs text-white/80 mb-2">
                  {product.description}
                </p>
                <div className="text-sm font-semibold text-brand-primary">
                  {product.price}
                </div>
              </div>

              {/* Play/Pause Button for Videos */}
              {product.media_url && product.media_type === 'video' && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => toggleVideo(index === 0 ? videoRef1 : videoRef2)}
                  className="absolute top-4 right-4 bg-black/30 hover:bg-black/50 text-white"
                >
                  <Play className="h-4 w-4" />
                </Button>
              )}

              {/* Hover Effect */}
              <motion.div
                whileHover={{ opacity: 1 }}
                initial={{ opacity: 0 }}
                className="absolute inset-0 bg-brand-primary/10"
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* View All Button */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="text-center mt-6"
      >
        <Button 
          className="btn-neon"
          onClick={() => window.location.href = '/shop'}
        >
          View All Products
        </Button>
      </motion.div>
    </motion.section>
  );
};

export default FeaturedProducts;