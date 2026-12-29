import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { Heart, Share, Star, ShoppingCart, Eye, Glasses } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import PrescriptionModal from '@/components/modals/PrescriptionModal';
import SelectLensesModal from '@/components/modals/SelectLensesModal';
import { supabase } from '@/integrations/supabase/client';
import { useCart } from '@/hooks/useCart';
import { formatINR } from '@/lib/currency';
import {
  extractProductSpecs,
  getAudienceLabel,
  getProductAudiences,
  getProductStock,
  isProductInStock,
  looksLikeHtml,
  sanitizeDescriptionHtml,
} from '@/lib/product';

const ProductDescription: React.FC<{ description?: string | null }> = ({ description }) => {
  if (!description || !description.trim()) {
    return (
      <p className="text-sm text-muted-foreground text-left leading-relaxed">
        No description provided for this frame.
      </p>
    );
  }

  const trimmed = description.trim();

  if (looksLikeHtml(trimmed)) {
    const safeHtml = sanitizeDescriptionHtml(trimmed);
    return (
      <div
        className="text-left text-sm sm:text-[15px] text-muted-foreground leading-7 space-y-3 break-words max-w-prose [&_h1]:font-serif [&_h1]:text-foreground [&_h1]:text-xl [&_h1]:mt-4 [&_h1]:mb-2 [&_h2]:font-serif [&_h2]:text-foreground [&_h2]:text-lg [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-foreground [&_h3]:font-medium [&_h3]:mt-3 [&_h3]:mb-1.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5 [&_p]:mb-3"
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      />
    );
  }

  // Plain-text / markdown-like formatting: paragraphs, headings ending with ':', bullet lines
  const blocks = trimmed.split(/\n{2,}/);

  return (
    <div className="text-left text-sm sm:text-[15px] text-muted-foreground leading-7 space-y-3.5 break-words max-w-prose">
      {blocks.map((block, bIdx) => {
        const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
        const allBullets = lines.length > 0 && lines.every((l) => /^[-•*]\s+/.test(l));

        if (allBullets) {
          return (
            <ul key={bIdx} className="list-disc pl-5 space-y-1.5">
              {lines.map((line, lIdx) => (
                <li key={lIdx}>{line.replace(/^[-•*]\s+/, '')}</li>
              ))}
            </ul>
          );
        }

        return (
          <div key={bIdx} className="space-y-1.5">
            {lines.map((line, lIdx) => {
              const isBullet = /^[-•*]\s+/.test(line);
              const isHeading = line.length < 48 && line.endsWith(':');

              if (isHeading) {
                return (
                  <h4
                    key={lIdx}
                    className="text-xs uppercase tracking-[0.14em] font-semibold text-foreground pt-1"
                  >
                    {line}
                  </h4>
                );
              }
              if (isBullet) {
                return (
                  <div key={lIdx} className="flex items-start gap-2 pl-2">
                    <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    <span>{line.replace(/^[-•*]\s+/, '')}</span>
                  </div>
                );
              }
              return <p key={lIdx}>{line}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
};

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [selectedImage, setSelectedImage] = useState(0);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [showSelectLensesModal, setShowSelectLensesModal] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [product, setProduct] = useState<any>(null);
  const [productImages, setProductImages] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      setSelectedImage(0);
      void fetchProduct();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const { data: productData } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (productData) {
        setProduct(productData);

        const [{ data: imagesData }, { data: reviewsData }, { data: relData }] = await Promise.all([
          supabase
            .from('product_images')
            .select('*')
            .eq('product_id', id)
            .order('position'),
          supabase
            .from('reviews')
            .select('*')
            .eq('product_id', id)
            .order('created_at', { ascending: false }),
          supabase
            .from('products')
            .select('id, name, price, stock, product_images(path, position)')
            .neq('id', id)
            .limit(3),
        ]);

        setProductImages(imagesData || []);
        setReviews(reviewsData || []);
        setRelatedProducts(relData || []);
      } else {
        setProduct(null);
      }
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[70vh] bg-background flex items-center justify-center px-4">
        <div className="text-center max-w-md bg-card border border-border rounded-lg p-10">
          <h1 className="font-serif text-2xl font-medium text-foreground mb-2">
            Product not found
          </h1>
          <p className="text-sm text-muted-foreground mb-6">
            This product may have been removed or is unavailable.
          </p>
          <Button
            onClick={() => navigate('/shop')}
            className="btn-neon rounded-sm px-7 h-10 text-xs uppercase tracking-[0.15em]"
          >
            Back to Shop
          </Button>
        </div>
      </div>
    );
  }

  const stockCount = getProductStock(product);
  const inStock = isProductInStock(product);
  const audiences = getProductAudiences(product);
  const specsInfo = extractProductSpecs(product.specs);

  const displayImages =
    productImages.length > 0
      ? productImages.map((img) => img.path)
      : ['/placeholder.svg'];

  const handleAddToCart = async () => {
    if (!inStock) return;
    await addItem(
      {
        productId: product.id,
        name: product.name,
        price: Number(product.price) || 0,
        image: displayImages[0],
        maxStock: stockCount,
      },
      1
    );
  };

  const handleBuyNow = async () => {
    if (!inStock) return;
    const ok = await addItem(
      {
        productId: product.id,
        name: product.name,
        price: Number(product.price) || 0,
        image: displayImages[0],
        maxStock: stockCount,
      },
      1
    );
    if (ok) {
      navigate('/checkout');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45 }}
      className="min-h-screen bg-background"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {/* Product Images */}
          <div>
            <motion.div
              initial={{ opacity: 0.85 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="aspect-square rounded-md border border-border bg-secondary relative overflow-hidden mb-3"
            >
              <img
                src={displayImages[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />

              {product.featured && (
                <Badge className="absolute top-3 left-3 bg-[#C7A46B] text-[#1C1611] rounded-sm text-[10px] uppercase tracking-[0.14em] hover:bg-[#C7A46B]">
                  Featured
                </Badge>
              )}
              <Badge className="absolute top-3 right-3 bg-[#1C1611]/90 text-[#FAF5EC] border border-[#C7A46B]/40 rounded-sm text-[10px] tracking-[0.12em] hover:bg-[#1C1611]">
                {inStock ? 'In Stock' : 'Out of Stock'}
              </Badge>

              <Button
                variant="ghost"
                size="icon"
                className="absolute bottom-3 right-3 h-9 w-9 rounded-full bg-[#1C1611]/60 hover:bg-[#1C1611]/80 text-[#FAF5EC] border border-[#FAF5EC]/20"
                aria-label="Inspect image"
              >
                <Eye className="h-4 w-4" strokeWidth={1.6} />
              </Button>
            </motion.div>

            {displayImages.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {displayImages.map((image, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setSelectedImage(index)}
                    className={`w-16 h-16 shrink-0 rounded-sm border overflow-hidden ${
                      selectedImage === index
                        ? 'border-primary ring-1 ring-primary'
                        : 'border-border opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={image} alt={`${product.name} ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6 text-left">
            <div className="border-b border-border pb-5">
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i <
                        Math.floor(
                          reviews.length > 0
                            ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
                            : 4.5
                        )
                          ? 'text-primary fill-current'
                          : 'text-border'
                      }`}
                    />
                  ))}
                  <span className="text-xs text-muted-foreground ml-1 tabular-nums">
                    {reviews.length > 0
                      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
                      : '4.5'}{' '}
                    ({reviews.length} reviews)
                  </span>
                </div>

                {audiences.map((aud) => (
                  <Badge
                    key={aud}
                    variant="outline"
                    className="rounded-sm text-[10px] uppercase tracking-[0.12em] border-primary/40 text-primary"
                  >
                    {getAudienceLabel(aud)}
                  </Badge>
                ))}
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-medium text-foreground mb-3">
                {product.name}
              </h1>

              <div className="flex items-baseline gap-3 mb-2">
                <span className="font-serif text-3xl font-semibold text-foreground tabular-nums">
                  {formatINR(product.price)}
                </span>
                <span className="text-base text-muted-foreground line-through tabular-nums">
                  {formatINR(Math.round(Number(product.price) * 1.2))}
                </span>
              </div>

              <p
                className={`text-xs font-medium uppercase tracking-[0.12em] ${
                  inStock ? 'text-emerald-700 dark:text-emerald-400' : 'text-destructive'
                }`}
              >
                {inStock ? `In Stock · ${stockCount} available` : 'Out of Stock'}
              </p>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-xs uppercase tracking-[0.18em] font-semibold text-primary mb-2.5 text-left">
                Description
              </h3>
              <ProductDescription description={product.description} />
            </div>

            {/* Specifications */}
            {specsInfo.type !== 'empty' && (
              <div className="border-t border-border pt-5">
                <h3 className="text-xs uppercase tracking-[0.18em] font-semibold text-primary mb-3 text-left">
                  Specifications
                </h3>
                {specsInfo.type === 'entries' && (
                  <div className="divide-y divide-border/60">
                    {specsInfo.entries.map(([key, value]) => (
                      <div key={key} className="flex justify-between gap-4 py-2 text-sm">
                        <span className="text-muted-foreground text-left">{key}</span>
                        <span className="text-foreground font-medium text-right break-words">
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {specsInfo.text && (
                  <div className="mt-2">
                    <ProductDescription description={specsInfo.text} />
                  </div>
                )}
              </div>
            )}

            {/* Reviews Section */}
            {reviews.length > 0 && (
              <div className="border-t border-border pt-5">
                <h3 className="text-xs uppercase tracking-[0.18em] font-semibold text-primary mb-3 text-left">
                  Customer Reviews
                </h3>
                <div className="space-y-3">
                  {reviews.slice(0, 3).map((review) => (
                    <div key={review.id} className="border border-border bg-card rounded-md p-3.5 text-left">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3.5 w-3.5 ${
                              i < review.rating ? 'text-primary fill-current' : 'text-border'
                            }`}
                          />
                        ))}
                        <span className="text-xs text-muted-foreground ml-1">
                          {new Date(review.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-foreground leading-relaxed">{review.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={handleAddToCart}
                  className="btn-ghost-neon flex-1 h-11 rounded-sm text-xs uppercase tracking-[0.15em]"
                  disabled={!inStock}
                >
                  <ShoppingCart className="h-4 w-4 mr-2" strokeWidth={1.6} />
                  {inStock ? 'Add to Cart' : 'Out of Stock'}
                </Button>
                <Button
                  onClick={handleBuyNow}
                  className="btn-neon flex-1 h-11 rounded-sm text-xs uppercase tracking-[0.15em]"
                  disabled={!inStock}
                >
                  {inStock ? 'Buy Now' : 'Out of Stock'}
                </Button>
              </div>

              <div className="flex gap-2.5">
                <Button
                  onClick={() => setShowSelectLensesModal(true)}
                  variant="outline"
                  className="btn-ghost-neon flex-1 h-10 rounded-sm text-xs uppercase tracking-[0.14em]"
                  disabled={!inStock}
                >
                  <Glasses className="h-4 w-4 mr-2" strokeWidth={1.6} />
                  Choose Lens
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setIsWishlisted(!isWishlisted)}
                  className={`h-10 w-10 rounded-sm shrink-0 ${
                    isWishlisted ? 'text-destructive border-destructive/50' : 'btn-ghost-neon'
                  }`}
                  aria-label="Wishlist"
                >
                  <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} strokeWidth={1.6} />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="btn-ghost-neon h-10 w-10 rounded-sm shrink-0"
                  aria-label="Share"
                >
                  <Share className="h-4 w-4" strokeWidth={1.6} />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 pt-10 border-t border-border">
            <p className="section-eyebrow mb-1">Curated Pairing</p>
            <h3 className="font-serif text-2xl font-medium text-foreground mb-6">
              You might also like
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {relatedProducts.map((rel) => {
                const imgs = (rel.product_images || [])
                  .slice()
                  .sort((a: any, b: any) => (a.position ?? 0) - (b.position ?? 0));
                const relImg = imgs[0]?.path || '/placeholder.svg';
                return (
                  <div
                    key={rel.id}
                    onClick={() => navigate(`/product/${rel.id}`)}
                    className="aspect-[4/3] rounded-md relative overflow-hidden cursor-pointer product-card bg-secondary"
                  >
                    <img src={relImg} alt={rel.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#16110D]/80 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 text-[#FAF5EC]">
                      <h4 className="font-serif text-base sm:text-lg font-medium truncate">
                        {rel.name}
                      </h4>
                      <p className="text-xs text-[#D7BA85] tabular-nums">{formatINR(rel.price)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Prescription Modal */}
      <PrescriptionModal
        isOpen={showPrescriptionModal}
        onClose={() => setShowPrescriptionModal(false)}
        productId={product.id}
      />

      {/* Select Lenses Modal */}
      <SelectLensesModal
        isOpen={showSelectLensesModal}
        onClose={() => setShowSelectLensesModal(false)}
        productId={product.id}
      />
    </motion.div>
  );
};

export default ProductDetail;
