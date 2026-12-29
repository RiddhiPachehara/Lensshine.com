import React from 'react';
import { motion } from 'framer-motion';
import { Star, Heart, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/hooks/useCart';
import { formatINR } from '@/lib/currency';
import { getProductStock, isProductInStock } from '@/lib/product';

interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  stock?: number | null;
  inStock?: boolean;
  rating: number;
  reviews: number;
}

interface ProductCardProps {
  product: Product;
  viewMode?: 'grid' | 'list';
}

const ProductCard: React.FC<ProductCardProps> = ({ product, viewMode = 'grid' }) => {
  const navigate = useNavigate();
  const { addItem } = useCart();

  const stock = getProductStock(product);
  const inStock = isProductInStock(product);
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleProductClick = () => {
    navigate(`/product/${product.id}`);
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!inStock) return;
    await addItem(
      {
        productId: product.id,
        name: product.name,
        price: Number(product.price) || 0,
        image: product.image,
        maxStock: stock,
      },
      1
    );
  };

  if (viewMode === 'list') {
    return (
      <motion.div
        whileHover={{ y: -2 }}
        className="rounded-md p-4 product-card cursor-pointer"
        onClick={handleProductClick}
      >
        <div className="flex gap-4">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-sm flex-shrink-0 relative overflow-hidden bg-secondary">
            <img
              src={product.image}
              alt={product.name}
              className={`w-full h-full object-cover ${!inStock ? 'opacity-60' : ''}`}
            />
            {!inStock ? (
              <Badge className="absolute top-1.5 left-1.5 bg-destructive text-destructive-foreground text-[9px] uppercase tracking-wider rounded-sm px-1.5 py-0.5">
                Out of Stock
              </Badge>
            ) : discount > 0 ? (
              <Badge className="absolute top-1.5 left-1.5 bg-[#1C1611]/90 text-[#FAF5EC] border border-[#C7A46B]/40 text-[10px] tracking-wider rounded-sm px-1.5 py-0.5 hover:bg-[#1C1611]">
                {discount}% OFF
              </Badge>
            ) : null}
          </div>

          <div className="flex-1 min-w-0 flex flex-col justify-between">
            <div>
              <h3 className="font-serif text-lg font-medium text-foreground truncate mb-1">
                {product.name}
              </h3>

              <div className="flex items-center gap-2 mb-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3 w-3 ${
                        i < Math.floor(product.rating)
                          ? 'text-primary fill-current'
                          : 'text-border'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  ({product.reviews})
                </span>
                <span
                  className={`text-[10px] uppercase tracking-wider font-medium ${
                    inStock ? 'text-emerald-700 dark:text-emerald-400' : 'text-destructive'
                  }`}
                >
                  {inStock ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>

              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-lg font-semibold text-foreground tabular-nums">
                  {formatINR(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-xs text-muted-foreground line-through tabular-nums">
                    {formatINR(product.originalPrice)}
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                size="sm"
                disabled={!inStock}
                onClick={handleAddToCart}
                className="btn-neon flex-1 h-8 rounded-sm text-[11px] uppercase tracking-[0.12em] disabled:opacity-50"
              >
                <ShoppingCart className="h-3 w-3 mr-1.5" />
                {inStock ? 'Add to Cart' : 'Out of Stock'}
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={(e) => e.stopPropagation()}
                className="btn-ghost-neon h-8 w-8 rounded-sm"
                aria-label="Add to wishlist"
              >
                <Heart className="h-3.5 w-3.5" strokeWidth={1.6} />
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="group rounded-md overflow-hidden product-card cursor-pointer flex flex-col"
      onClick={handleProductClick}
    >
      <div className="aspect-[4/4] relative overflow-hidden bg-secondary">
        <img
          src={product.image}
          alt={product.name}
          className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 ${!inStock ? 'opacity-65' : ''}`}
        />

        {!inStock ? (
          <Badge className="absolute top-2.5 left-2.5 bg-destructive text-destructive-foreground text-[10px] tracking-[0.12em] uppercase rounded-sm px-2 py-0.5 z-10">
            Out of Stock
          </Badge>
        ) : discount > 0 ? (
          <Badge className="absolute top-2.5 left-2.5 bg-[#1C1611]/90 text-[#FAF5EC] border border-[#C7A46B]/40 text-[10px] tracking-[0.12em] uppercase rounded-sm px-2 py-0.5 z-10 hover:bg-[#1C1611]">
            {discount}% OFF
          </Badge>
        ) : null}

        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => e.stopPropagation()}
          className="absolute top-2.5 right-2.5 h-8 w-8 rounded-full bg-[#FAF5EC]/85 hover:bg-[#FAF5EC] text-[#281C15] z-10"
          aria-label="Add to wishlist"
        >
          <Heart className="h-3.5 w-3.5" strokeWidth={1.6} />
        </Button>

        <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#16110D]/70 to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300">
          <Button
            size="sm"
            disabled={!inStock}
            onClick={handleAddToCart}
            className="w-full btn-neon h-8 rounded-sm text-[11px] uppercase tracking-[0.12em] disabled:opacity-60"
          >
            <ShoppingCart className="h-3 w-3 mr-1.5" />
            {inStock ? 'Quick Add' : 'Out of Stock'}
          </Button>
        </div>
      </div>

      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-serif text-base sm:text-lg font-medium text-foreground truncate mb-1">
            {product.name}
          </h3>

          <div className="flex items-center justify-between gap-1 mb-2.5">
            <div className="flex items-center gap-1">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3 w-3 ${
                      i < Math.floor(product.rating)
                        ? 'text-primary fill-current'
                        : 'text-border'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                ({product.reviews})
              </span>
            </div>
            <span
              className={`text-[10px] uppercase tracking-wider font-medium ${
                inStock ? 'text-emerald-700 dark:text-emerald-400' : 'text-destructive'
              }`}
            >
              {inStock ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-base sm:text-lg font-semibold text-foreground tabular-nums">
            {formatINR(product.price)}
          </span>
          {product.originalPrice && (
            <span className="text-xs text-muted-foreground line-through tabular-nums">
              {formatINR(product.originalPrice)}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
