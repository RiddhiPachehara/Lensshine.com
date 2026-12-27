import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams } from 'react-router-dom';
import { Heart, Share, Star, ShoppingCart, Eye, Glasses } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import PrescriptionModal from '@/components/modals/PrescriptionModal';
import SelectLensesModal from '@/components/modals/SelectLensesModal';
import { supabase } from '@/integrations/supabase/client';

const ProductDetail = () => {
  const { id } = useParams();
  const [selectedImage, setSelectedImage] = useState(0);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [showSelectLensesModal, setShowSelectLensesModal] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [product, setProduct] = useState<any>(null);
  const [productImages, setProductImages] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      // Fetch product
      const { data: productData } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();

      if (productData) {
        setProduct(productData);

        // Fetch product images
        const { data: imagesData } = await supabase
          .from('product_images')
          .select('*')
          .eq('product_id', id)
          .order('position');

        if (imagesData) {
          setProductImages(imagesData);
        }

        // Fetch reviews
        const { data: reviewsData } = await supabase
          .from('reviews')
          .select('*')
          .eq('product_id', id)
          .order('created_at', { ascending: false });

        if (reviewsData) {
          setReviews(reviewsData);
        }
      }
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fallback product for demo
  const fallbackProduct = {
    id: id || '1',
    name: 'PILOT Golden & Black Round Eyeglasses',
    price: 349,
    originalPrice: 449,
    discount: '22% OFF',
    rating: 4.8,
    reviews: 847,
    images: [
      'bg-gradient-to-br from-[#6B5030] via-[#4A3622] to-[#261B12]',
      'bg-gradient-to-br from-[#2B2521] to-[#14110F]',
      'bg-gradient-to-br from-[#5A4632] to-[#281F17]'
    ],
    description: 'Premium round eyeglasses with golden accents and black frame. Perfect for both professional and casual settings.',
    specifications: {
      'Frame Material': 'Titanium Alloy',
      'Lens Width': '52mm',
      'Bridge Width': '18mm',
      'Temple Length': '145mm',
      'Frame Type': 'Full Rim',
      'Shape': 'Round'
    },
    features: [
      'Blue light protection',
      'Anti-reflective coating',
      'Scratch resistant',
      'UV protection',
      'Lightweight design'
    ],
    inStock: true,
    isLimited: true
  };

  const displayProduct = product || fallbackProduct;
  const displayImages = productImages.length > 0 
    ? productImages.map(img => img.path)
    : fallbackProduct.images;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  const relatedProducts = [
    { id: '2', name: 'Classic Square', price: 299, image: 'bg-gradient-to-br from-[#3C3026] to-[#1C1611]' },
    { id: '3', name: 'Modern Cat Eye', price: 399, image: 'bg-gradient-to-br from-[#5A4332] to-[#281D15]' },
  ];

  const handleBuyNow = () => {
    setShowPrescriptionModal(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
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
            className={`aspect-square rounded-md border border-border ${productImages.length > 0 ? '' : displayImages[selectedImage]} relative overflow-hidden mb-3`}
            style={productImages.length > 0 ? { backgroundImage: `url(${displayImages[selectedImage]})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
          >
            {/* Badges */}
            {displayProduct.featured && (
              <Badge className="absolute top-3 left-3 bg-[#C7A46B] text-[#1C1611] rounded-sm text-[10px] uppercase tracking-[0.14em] hover:bg-[#C7A46B]">
                Featured
              </Badge>
            )}
            <Badge className="absolute top-3 right-3 bg-[#1C1611]/90 text-[#FAF5EC] border border-[#C7A46B]/40 rounded-sm text-[10px] tracking-[0.12em] hover:bg-[#1C1611]">
              {Math.round(((displayProduct.price * 1.2 - displayProduct.price) / (displayProduct.price * 1.2)) * 100)}% OFF
            </Badge>

            {/* 360° View Button */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute bottom-3 right-3 h-9 w-9 rounded-full bg-[#1C1611]/60 hover:bg-[#1C1611]/80 text-[#FAF5EC] border border-[#FAF5EC]/20"
            >
              <Eye className="h-4 w-4" strokeWidth={1.6} />
            </Button>
          </motion.div>

          {/* Image Thumbnails */}
          <div className="flex gap-2.5">
            {displayImages.map((image, index) => (
              <button
                key={index}
                onClick={() => setSelectedImage(index)}
                className={`w-16 h-16 rounded-sm border ${productImages.length > 0 ? '' : image} ${
                  selectedImage === index ? 'border-primary ring-1 ring-primary' : 'border-border opacity-75 hover:opacity-100'
                }`}
                style={productImages.length > 0 ? { backgroundImage: `url(${image})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
              />
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          {/* Header */}
          <div className="border-b border-border pb-5">
            <div className="flex items-center gap-1.5 mb-2.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-3.5 w-3.5 ${
                    i < Math.floor(reviews.length > 0 ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length : 4.5)
                      ? 'text-primary fill-current'
                      : 'text-border'
                  }`}
                />
              ))}
              <span className="text-xs text-muted-foreground ml-1 tabular-nums">
                {reviews.length > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) : '4.5'} ({reviews.length} reviews)
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-medium text-foreground mb-3">
              {displayProduct.name}
            </h1>

            <div className="flex items-baseline gap-3">
              <span className="font-serif text-3xl font-semibold text-foreground tabular-nums">
                ₹{displayProduct.price}
              </span>
              <span className="text-base text-muted-foreground line-through tabular-nums">
                ₹{Math.round(displayProduct.price * 1.2)}
              </span>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-muted-foreground leading-relaxed">
            {displayProduct.description}
          </p>

          {/* Features */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.18em] font-semibold text-primary mb-3">Highlights</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {(displayProduct.features || fallbackProduct.features).map((feature, index) => (
                <div key={index} className="flex items-center gap-2 text-xs sm:text-sm text-foreground/90">
                  <div className="w-1.5 h-1.5 bg-primary rotate-45 shrink-0" />
                  {feature}
                </div>
              ))}
            </div>
          </div>

          {/* Specifications */}
          <div className="border-t border-border pt-5">
            <h3 className="text-xs uppercase tracking-[0.18em] font-semibold text-primary mb-3">Specifications</h3>
            <div className="divide-y divide-border/60">
              {Object.entries(displayProduct.specs || fallbackProduct.specifications).map(([key, value]) => (
                <div key={key} className="flex justify-between py-2 text-sm">
                  <span className="text-muted-foreground">{key}</span>
                  <span className="text-foreground font-medium">{String(value)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews Section */}
          {reviews.length > 0 && (
            <div className="border-t border-border pt-5">
              <h3 className="text-xs uppercase tracking-[0.18em] font-semibold text-primary mb-3">Customer Reviews</h3>
              <div className="space-y-3">
                {reviews.slice(0, 3).map((review) => (
                  <div key={review.id} className="border border-border bg-card rounded-md p-3.5">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < review.rating
                              ? 'text-primary fill-current'
                              : 'text-border'
                          }`}
                        />
                      ))}
                      <span className="text-xs text-muted-foreground ml-1">
                        {new Date(review.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-foreground">{review.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3 pt-2">
            <div className="flex gap-3">
              <Button
                onClick={handleBuyNow}
                className="btn-neon flex-1 h-11 rounded-sm text-xs uppercase tracking-[0.15em]"
                disabled={!displayProduct.inStock}
              >
                <ShoppingCart className="h-4 w-4 mr-2" strokeWidth={1.6} />
                {displayProduct.inStock ? 'Buy Now' : 'Out of Stock'}
              </Button>
              <Button
                onClick={() => setShowSelectLensesModal(true)}
                variant="outline"
                className="btn-ghost-neon h-11 px-5 rounded-sm text-xs uppercase tracking-[0.14em]"
                disabled={!displayProduct.inStock}
              >
                <Glasses className="h-4 w-4 mr-2" strokeWidth={1.6} />
                Choose Lens
              </Button>
            </div>
            <div className="flex gap-2.5">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setIsWishlisted(!isWishlisted)}
                className={`h-10 w-10 rounded-sm ${isWishlisted ? 'text-destructive border-destructive/50' : 'btn-ghost-neon'}`}
                aria-label="Wishlist"
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} strokeWidth={1.6} />
              </Button>
              <Button variant="outline" size="icon" className="btn-ghost-neon h-10 w-10 rounded-sm" aria-label="Share">
                <Share className="h-4 w-4" strokeWidth={1.6} />
              </Button>
            </div>
          </div>
        </div>
        </div>

        {/* Related Products */}
        <div className="mt-16 pt-10 border-t border-border">
          <p className="section-eyebrow mb-1">Curated Pairing</p>
          <h3 className="font-serif text-2xl font-medium text-foreground mb-6">
            You might also like
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {relatedProducts.map((relatedProduct) => (
              <div
                key={relatedProduct.id}
                className={`aspect-[4/3] rounded-md ${relatedProduct.image} relative overflow-hidden cursor-pointer product-card`}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-[#16110D]/80 to-transparent" />
                <div className="absolute bottom-4 left-4 text-[#FAF5EC]">
                  <h4 className="font-serif text-lg font-medium">{relatedProduct.name}</h4>
                  <p className="text-xs text-[#D7BA85] tabular-nums">${relatedProduct.price}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Prescription Modal */}
      <PrescriptionModal
        isOpen={showPrescriptionModal}
        onClose={() => setShowPrescriptionModal(false)}
        productId={displayProduct.id}
      />

      {/* Select Lenses Modal */}
      <SelectLensesModal
        isOpen={showSelectLensesModal}
        onClose={() => setShowSelectLensesModal(false)}
        productId={displayProduct.id}
      />
    </motion.div>
  );
};

export default ProductDetail;