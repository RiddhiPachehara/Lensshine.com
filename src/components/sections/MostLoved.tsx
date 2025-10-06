import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';

const MostLoved = () => {
  const navigate = useNavigate();
  const [featuredProduct, setFeaturedProduct] = useState<any>(null);

  useEffect(() => {
    fetchFeaturedProduct();
  }, []);

  const fetchFeaturedProduct = async () => {
    try {
      const { data } = await supabase
        .from('products')
        .select(`
          *,
          product_images(path, position)
        `)
        .eq('featured', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (data) {
        const sortedImages = data.product_images?.sort((a: any, b: any) => a.position - b.position) || [];
        setFeaturedProduct({
          id: data.id,
          name: data.name,
          description: data.description || 'Premium eyewear',
          rating: 4.8,
          reviews: 847,
          price: `₹${data.price}`,
          originalPrice: `₹${Math.round(data.price * 1.25)}`,
          discount: '20% OFF',
          image: sortedImages[0]?.path || 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600',
          isLimited: true
        });
      }
    } catch (error) {
      console.error('Error fetching featured product:', error);
    }
  };

  // Fallback product
  const defaultProduct = {
    id: 'pilot-golden-black',
    name: 'PILOT',
    description: 'Golden & Black Round Eyeglasses',
    rating: 4.8,
    reviews: 847,
    price: '₹349',
    originalPrice: '₹449',
    discount: '22% OFF',
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600',
    isLimited: true
  };

  const product = featuredProduct || defaultProduct;

  return (
    <motion.section
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="px-4 py-8"
    >
      <div className="mb-6">
        <h2 className="text-xl font-bold text-foreground mb-2">
          Most Loved
        </h2>
        <p className="text-muted-foreground text-sm">
          Customers favourite listed every 15 days
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="relative rounded-2xl overflow-hidden product-card cursor-pointer"
        onClick={() => navigate(`/product/${product.id}`)}
      >
        {/* Product Image */}
        <div className="aspect-[4/3] relative overflow-hidden bg-muted">
          <img 
            src={product.image} 
            alt={product.name}
            className="w-full h-full object-cover"
          />
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          
          {/* Limited Edition Badge */}
          {product.isLimited && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4, type: "spring" }}
              className="absolute top-4 right-4 bg-brand-primary text-brand-dark px-3 py-1 rounded-full text-xs font-bold"
            >
              LIMITED
            </motion.div>
          )}

          {/* Discount Badge */}
          <motion.div
            initial={{ x: -100 }}
            animate={{ x: 0 }}
            transition={{ delay: 0.3, type: "spring" }}
            className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold"
          >
            {product.discount}
          </motion.div>

          {/* Product Info */}
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            {/* Rating */}
            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3 w-3 ${
                      i < Math.floor(product.rating)
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-400'
                    }`}
                  />
                ))}
                <span className="text-xs ml-1">
                  {product.rating} ({product.reviews})
                </span>
              </div>
            </div>

            {/* Product Name */}
            <h3 className="text-2xl font-bold mb-2 text-center">
              {product.name}
            </h3>
            
            {/* Product Description */}
            <p className="text-sm text-white/90 mb-4 text-center">
              {product.description}
            </p>

            {/* Price */}
            <div className="flex items-center justify-center gap-3 mb-4">
              <span className="text-xl font-bold text-brand-primary">
                {product.price}
              </span>
              <span className="text-sm text-white/60 line-through">
                {product.originalPrice}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button className="btn-neon flex-1 shock-pulse">
                Buy Now
              </Button>
              <Button variant="ghost" size="icon" className="text-white hover:text-brand-primary">
                <Heart className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Hover Effect */}
          <motion.div
            whileHover={{ opacity: 1 }}
            initial={{ opacity: 0 }}
            className="absolute inset-0 bg-brand-primary/10"
          />
        </div>
      </motion.div>

      {/* View More */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="text-center mt-6"
      >
        <Button variant="outline" className="btn-ghost-neon">
          View All Bestsellers
        </Button>
      </motion.div>
    </motion.section>
  );
};

export default MostLoved;