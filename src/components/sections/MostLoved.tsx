import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { formatINR } from '@/lib/currency';
import { getProductStock, isProductInStock } from '@/lib/product';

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
          price: formatINR(data.price),
          originalPrice: formatINR(Math.round(data.price * 1.25)),
          discount: '20% OFF',
          stock: getProductStock(data),
          inStock: isProductInStock(data),
          image: sortedImages[0]?.path || 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600',
          isLimited: true
        });
      }
    } catch (error) {
      console.error('Error fetching featured product:', error);
    }
  };

  const defaultProduct = {
    id: 'pilot-golden-black',
    name: 'PILOT',
    description: 'Golden & Black Round Eyeglasses',
    rating: 4.8,
    reviews: 847,
    price: formatINR(349),
    originalPrice: formatINR(449),
    discount: '22% OFF',
    stock: 10,
    inStock: true,
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600',
    isLimited: true
  };

  const product = featuredProduct || defaultProduct;

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
    >
      <div className="text-center mb-8 sm:mb-10">
        <p className="section-eyebrow mb-2">Patron&apos;s Choice</p>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-medium text-foreground mb-2">
          Most Loved
        </h2>
        <p className="text-muted-foreground text-sm">
          Our customers&apos; favorite release, refreshed every fifteen days
        </p>
      </div>

      <div
        onClick={() => navigate(`/product/${product.id}`)}
        className="group grid md:grid-cols-2 rounded-lg overflow-hidden border border-border bg-card shadow-sm hover:border-primary/50 transition-all duration-300 cursor-pointer"
      >
        {/* Photography Side */}
        <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[380px] overflow-hidden bg-secondary">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span className="bg-[#1C1611]/90 text-[#FAF5EC] border border-[#C7A46B]/50 px-2.5 py-1 rounded-sm text-[10px] uppercase tracking-[0.16em] font-medium">
              {product.discount}
            </span>
            {product.isLimited && (
              <span className="bg-[#C7A46B] text-[#1C1611] px-2.5 py-1 rounded-sm text-[10px] uppercase tracking-[0.16em] font-semibold">
                Limited
              </span>
            )}
          </div>
        </div>

        {/* Details Side */}
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12 bg-card">
          <div className="flex items-center gap-1.5 mb-4">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-3.5 w-3.5 ${
                  i < Math.floor(product.rating)
                    ? 'text-primary fill-current'
                    : 'text-border'
                }`}
              />
            ))}
            <span className="text-xs text-muted-foreground ml-1 tabular-nums">
              {product.rating} · {product.reviews} reviews
            </span>
          </div>

          <h3 className="font-display text-3xl sm:text-4xl font-medium text-foreground mb-2">
            {product.name}
          </h3>

          <p className="text-sm sm:text-base text-muted-foreground mb-6 leading-relaxed">
            {product.description}
          </p>

          <div className="flex items-baseline gap-3 mb-7 pb-6 border-b border-border">
            <span className="text-2xl sm:text-3xl font-serif font-semibold text-foreground tabular-nums">
              {product.price}
            </span>
            <span className="text-sm text-muted-foreground line-through tabular-nums">
              {product.originalPrice}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Button className="btn-neon flex-1 h-11 rounded-sm text-xs uppercase tracking-[0.16em]" disabled={!product.inStock}>
              {product.inStock ? 'Buy Now' : 'Out of Stock'}
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={(e) => e.stopPropagation()}
              className="btn-ghost-neon h-11 w-11 rounded-sm shrink-0"
              aria-label="Add to wishlist"
            >
              <Heart className="h-4 w-4" strokeWidth={1.6} />
            </Button>
          </div>
        </div>
      </div>

      <div className="text-center mt-8">
        <Button
          variant="outline"
          onClick={() => navigate('/shop')}
          className="btn-ghost-neon rounded-sm h-10 px-7 text-xs uppercase tracking-[0.16em]"
        >
          View All Bestsellers
        </Button>
      </div>
    </motion.section>
  );
};

export default MostLoved;
