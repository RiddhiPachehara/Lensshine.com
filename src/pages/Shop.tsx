import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import { Search, Grid, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ProductCard from '@/components/ui/product-card';
import { supabase } from '@/integrations/supabase/client';
import {
  AUDIENCE_OPTIONS,
  AudienceKey,
  getProductAudiences,
  getProductStock,
  isProductInStock,
  isValidAudience,
} from '@/lib/product';

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialAudienceParam = searchParams.get('audience') || 'all';
  const initialAudience: 'all' | AudienceKey = isValidAudience(initialAudienceParam)
    ? initialAudienceParam
    : 'all';
  const initialCategory = searchParams.get('category') || 'all';

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedAudience, setSelectedAudience] = useState<'all' | AudienceKey>(initialAudience);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Sync URL query params into state when header navigation changes
  useEffect(() => {
    const q = searchParams.get('q');
    const aud = searchParams.get('audience');
    const cat = searchParams.get('category');

    setSearchQuery(q || '');
    setSelectedAudience(aud && isValidAudience(aud) ? aud : 'all');
    setSelectedCategory(cat || 'all');
  }, [searchParams]);

  useEffect(() => {
    void fetchProducts();
    void fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      const { data } = await supabase
        .from('products')
        .select(`
          *,
          product_images(path, alt_text, position)
        `)
        .order('created_at', { ascending: false });

      if (data) {
        const productsWithMeta = data.map((product: any) => {
          const sortedImages = (product.product_images || [])
            .slice()
            .sort((a: any, b: any) => (a.position ?? 0) - (b.position ?? 0));
          return {
            ...product,
            image: sortedImages[0]?.path || '/placeholder.svg',
            category: product.category_id || 'uncategorized',
            stock: getProductStock(product),
            audiences: getProductAudiences(product),
            originalPrice: Math.round(Number(product.price) * 1.2),
            rating: 4.5,
            reviews: 24,
          };
        });
        setProducts(productsWithMeta);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data } = await supabase.from('categories').select('*').order('name');
      if (data) {
        setCategories([
          { id: 'all', name: 'All Types', slug: 'all' },
          ...data.map((cat: any) => ({ id: cat.id, name: cat.name, slug: cat.slug })),
        ]);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleAudienceClick = (aud: 'all' | AudienceKey) => {
    setSelectedAudience(aud);
    const next = new URLSearchParams(searchParams);
    if (aud === 'all') next.delete('audience');
    else next.set('audience', aud);
    setSearchParams(next, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const matchesSearch =
        !query ||
        String(product.name || '').toLowerCase().includes(query) ||
        String(product.description || '').toLowerCase().includes(query);

      const matchesAudience =
        selectedAudience === 'all' ||
        (Array.isArray(product.audiences) && product.audiences.includes(selectedAudience));

      // Support matching category either by ID or slug (e.g., ?category=sunglasses)
      const matchedCatObj = categories.find(
        (c) => c.id === selectedCategory || c.slug?.toLowerCase() === selectedCategory.toLowerCase()
      );
      const matchesCategory =
        selectedCategory === 'all' ||
        product.category === selectedCategory ||
        (matchedCatObj && product.category === matchedCatObj.id) ||
        (selectedCategory === 'eyeglasses' &&
          categories.some(
            (c) => c.id === product.category && String(c.slug).toLowerCase().includes('spectacle')
          ));

      const matchesStock = !inStockOnly || isProductInStock(product);

      return matchesSearch && matchesAudience && matchesCategory && matchesStock;
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => Number(b.price) - Number(a.price));
    }
    return filtered;
  }, [products, categories, searchQuery, selectedAudience, selectedCategory, inStockOnly, sortBy]);

  const pageHeading =
    selectedAudience === 'men'
      ? "Men's Eyewear"
      : selectedAudience === 'women'
      ? "Women's Eyewear"
      : selectedAudience === 'kids'
      ? "Kids' Eyewear"
      : 'All Eyewear';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45 }}
      className="min-h-screen bg-background"
    >
      {/* Search and Filters */}
      <div className="sticky top-[84px] md:top-[90px] z-40 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 space-y-3">
          {/* Search Bar + Sort */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4"
                strokeWidth={1.6}
              />
              <Input
                placeholder="Search frames, sunglasses, styles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-9 bg-card border-border focus-visible:ring-1 focus-visible:ring-primary rounded-sm text-sm"
              />
            </div>

            <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
              <SelectTrigger className="w-[140px] sm:w-[165px] h-9 text-xs bg-card rounded-sm">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Audience Filter Row (Men / Women / Kids) */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-0.5">
              <Button
                variant={selectedAudience === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleAudienceClick('all')}
                className={`h-8 px-3.5 rounded-sm text-xs uppercase tracking-[0.12em] shrink-0 ${
                  selectedAudience === 'all' ? 'btn-neon' : 'btn-ghost-neon'
                }`}
              >
                All
              </Button>
              {AUDIENCE_OPTIONS.map((opt) => (
                <Button
                  key={opt.key}
                  variant={selectedAudience === opt.key ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleAudienceClick(opt.key)}
                  className={`h-8 px-3.5 rounded-sm text-xs uppercase tracking-[0.12em] shrink-0 ${
                    selectedAudience === opt.key ? 'btn-neon' : 'btn-ghost-neon'
                  }`}
                >
                  {opt.navLabel}
                </Button>
              ))}

              {/* Product Type Filter divider */}
              {categories.length > 1 && (
                <span className="w-px h-5 self-center bg-border mx-1 shrink-0" />
              )}
              {categories.length > 1 &&
                categories.map((category) => (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedCategory(category.id)}
                    className={`h-8 px-3 rounded-sm text-xs shrink-0 ${
                      selectedCategory === category.id ? 'bg-accent text-foreground border-primary/50' : 'text-muted-foreground border-border'
                    }`}
                  >
                    {category.name}
                  </Button>
                ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setInStockOnly((prev) => !prev)}
                className={`hidden sm:inline-flex items-center h-8 px-3 rounded-sm border text-[11px] uppercase tracking-[0.1em] transition-colors ${
                  inStockOnly
                    ? 'bg-emerald-600/15 border-emerald-600/40 text-emerald-700 dark:text-emerald-400'
                    : 'bg-card border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                In Stock Only
              </button>

              <div className="flex border border-border rounded-sm overflow-hidden bg-card">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setViewMode('grid')}
                  className={`h-8 w-8 rounded-none ${
                    viewMode === 'grid' ? 'bg-accent text-primary' : 'text-muted-foreground'
                  }`}
                  aria-label="Grid view"
                >
                  <Grid className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setViewMode('list')}
                  className={`h-8 w-8 rounded-none border-l border-border ${
                    viewMode === 'list' ? 'bg-accent text-primary' : 'text-muted-foreground'
                  }`}
                  aria-label="List view"
                >
                  <List className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex items-baseline justify-between mb-6 gap-3">
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-foreground">
            {pageHeading}
          </h1>
          <p className="text-xs text-muted-foreground tabular-nums">
            {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'}
          </p>
        </div>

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
          <div
            className={`grid gap-3 sm:gap-5 ${
              viewMode === 'grid'
                ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
                : 'grid-cols-1 max-w-3xl'
            }`}
          >
            {filteredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.25) }}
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
            className="text-center py-16 border border-border rounded-md bg-card"
          >
            <h3 className="font-serif text-2xl font-medium text-foreground mb-2">
              No products found
            </h3>
            <p className="text-sm text-muted-foreground">
              {selectedAudience !== 'all'
                ? `No products are currently assigned to ${pageHeading}. Assign products in the Admin panel.`
                : 'Try adjusting your search or filters.'}
            </p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default Shop;
