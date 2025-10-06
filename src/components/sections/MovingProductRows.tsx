import React from 'react';
import { motion } from 'framer-motion';
import { Eye, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const MovingProductRows = () => {
  const navigate = useNavigate();

  const products = [
    {
      id: 1,
      name: "Aviator Classic",
      price: "₹2,999",
      image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 2,
      name: "Round Vintage",
      price: "₹3,499",
      image: "https://images.unsplash.com/photo-1508296695146-257a814070b4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 3,
      name: "Cat Eye Chic",
      price: "₹2,799",
      image: "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 4,
      name: "Square Bold",
      price: "₹3,299",
      image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 5,
      name: "Wayfarer Style",
      price: "₹2,599",
      image: "https://images.unsplash.com/photo-1577803645773-f96470509666?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 6,
      name: "Oversized Glam",
      price: "₹4,199",
      image: "https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&q=80",
    },
  ];

  const ProductCard = ({ product, className = "" }: { product: any, className?: string }) => (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`product-card bg-card rounded-2xl p-4 min-w-[200px] mx-2 ${className}`}
    >
      <div className="relative overflow-hidden rounded-xl mb-3">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-40 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <div className="flex gap-2">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => navigate(`/product/${product.id}`)}
              className="text-white hover:text-sky-400 bg-white/20 backdrop-blur"
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => navigate('/cart')}
              className="text-white hover:text-sky-400 bg-white/20 backdrop-blur"
            >
              <ShoppingCart className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
      
      <h4 className="font-semibold text-foreground mb-1 line-clamp-1">{product.name}</h4>
      <p className="text-sky-600 dark:text-sky-400 font-bold">{product.price}</p>
    </motion.div>
  );

  return (
    <section className="py-16 bg-background overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Trending Now
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            Discover our most popular eyewear collections
          </p>
        </motion.div>
      </div>

      {/* First Row - Left to Right */}
      <div className="relative mb-8">
        <div className="flex whitespace-nowrap animate-marquee-left">
          {[...products, ...products].map((product, index) => (
            <ProductCard key={`left-${index}`} product={product} />
          ))}
        </div>
      </div>

      {/* Second Row - Right to Left */}
      <div className="relative">
        <div className="flex whitespace-nowrap animate-marquee-right">
          {[...products.reverse(), ...products].map((product, index) => (
            <ProductCard key={`right-${index}`} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default MovingProductRows;