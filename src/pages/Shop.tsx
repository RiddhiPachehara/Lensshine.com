import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Grid, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ProductCard from '@/components/ui/product-card';
import { supabase } from '@/integrations/supabase/client';

const Shop = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      const { data } = await supabase
        .from('products')
        .select(`
          *,
          product_images(path, alt_text)
        `)
        .order('created_at', { ascending: false });
      
      if (data) {
        const productsWithImages = data.map(product => ({
          ...product,
          image: product.product_images?.[0]?.path || 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=400',
          category: product.category_id || 'uncategorized',
          originalPrice: product.price * 1.2, // Simulate discount
          rating: 4.5 + Math.random() * 0.5, // Random rating
          reviews: Math.floor(Math.random() * 200) + 50 // Random reviews
        }));
        setProducts(productsWithImages);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data } = await supabase
        .from('categories')
        .select('*')
        .order('name');
      
      if (data) {
        setCategories([
          { id: 'all', name: 'All' },
          ...data.map(cat => ({ id: cat.id, name: cat.name }))
        ]);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  // Use fetched categories or fallback

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1];
    return matchesSearch && matchesCategory && matchesPrice;
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="min-h-screen bg-background"
    >
      {/* Search and Filters */}
      <div className="sticky top-[84px] md:top-[90px] z-40 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          {/* Search Bar */}
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" strokeWidth={1.6} />
            <Input
              placeholder="Search frames, sunglasses, styles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-9 bg-card border-border focus-visible:ring-1 focus-visible:ring-primary rounded-sm text-sm"
            />
          </div>

          {/* Category Filters + View Toggle */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-0.5">
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                  className={`h-8 px-3.5 rounded-sm text-xs uppercase tracking-[0.12em] shrink-0 ${
                    selectedCategory === category.id ? "btn-neon" : "btn-ghost-neon"
                  }`}
                >
                  {category.name}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <p className="hidden sm:block text-xs text-muted-foreground tabular-nums">
                {filteredProducts.length} items
              </p>
              <div className="flex border border-border rounded-sm overflow-hidden bg-card">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setViewMode('grid')}
                  className={`h-8 w-8 rounded-none ${viewMode === 'grid' ? 'bg-accent text-primary' : 'text-muted-foreground'}`}
                  aria-label="Grid view"
                >
                  <Grid className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setViewMode('list')}
                  className={`h-8 w-8 rounded-none border-l border-border ${viewMode === 'list' ? 'bg-accent text-primary' : 'text-muted-foreground'}`}
                  aria-label="List view"
                >
                  <List className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
          <p className="sm:hidden text-[11px] text-muted-foreground mt-2 tabular-nums">
            {filteredProducts.length} products found
          </p>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-square bg-secondary rounded-md mb-3"></div>
                <div className="h-4 bg-secondary rounded-sm mb-2"></div>
                <div className="h-3 bg-secondary rounded-sm w-2/3"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className={`grid gap-3 sm:gap-5 ${
            viewMode === 'grid'
              ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
              : 'grid-cols-1 max-w-3xl'
          }`}>
            {filteredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
              >
                <ProductCard product={product} viewMode={viewMode} />
              </motion.div>
            ))}
          </div>
        )}

        {!loading && filteredProducts.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <h3 className="font-serif text-2xl font-medium text-foreground mb-2">
              No products found
            </h3>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search or filters
            </p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default Shop;