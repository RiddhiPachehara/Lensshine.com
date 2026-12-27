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

  const reversedProducts = [...products].reverse();

  const ProductCard = ({ product }: { product: any }) => (
    <div
      onClick={() => navigate(`/product/${product.id}`)}
      className="group product-card rounded-md p-3 w-[195px] sm:w-[220px] shrink-0 mx-2 cursor-pointer"
    >
      <div className="relative overflow-hidden rounded-sm mb-3 bg-secondary aspect-[4/3]">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-[#19130E]/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
          <Button
            size="icon"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/product/${product.id}`);
            }}
            className="h-9 w-9 rounded-full bg-[#FAF5EC]/90 text-[#281C15] hover:bg-[#FAF5EC]"
            aria-label={`View ${product.name}`}
          >
            <Eye className="h-4 w-4" strokeWidth={1.6} />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              navigate('/cart');
            }}
            className="h-9 w-9 rounded-full bg-[#FAF5EC]/90 text-[#281C15] hover:bg-[#FAF5EC]"
            aria-label="Go to cart"
          >
            <ShoppingCart className="h-4 w-4" strokeWidth={1.6} />
          </Button>
        </div>
      </div>

      <h4 className="font-serif text-base font-medium text-foreground truncate">{product.name}</h4>
      <p className="text-primary text-sm font-medium tabular-nums mt-0.5">{product.price}</p>
    </div>
  );

  return (
    <section className="py-12 sm:py-16 bg-secondary/45 border-y border-border/70 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <p className="section-eyebrow mb-2">Most Sought After</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-medium text-foreground mb-2">
            Trending Now
          </h2>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            Refined silhouettes favored by our patrons this season
          </p>
        </motion.div>
      </div>

      {/* First Row */}
      <div className="relative mb-5 flex">
        <div className="flex shrink-0 marquee-left">
          {[...products, ...products].map((product, index) => (
            <ProductCard key={`left-${index}`} product={product} />
          ))}
        </div>
      </div>

      {/* Second Row */}
      <div className="relative flex">
        <div className="flex shrink-0 marquee-right">
          {[...reversedProducts, ...reversedProducts].map((product, index) => (
            <ProductCard key={`right-${index}`} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default MovingProductRows;
