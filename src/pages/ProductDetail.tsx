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
      'bg-gradient-to-br from-yellow-600 via-amber-600 to-orange-600',
      'bg-gradient-to-br from-gray-800 to-black',
      'bg-gradient-to-br from-blue-500 to-purple-600'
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
    { id: '2', name: 'Classic Square', price: 299, image: 'bg-gradient-to-br from-blue-500 to-teal-600' },
    { id: '3', name: 'Modern Cat Eye', price: 399, image: 'bg-gradient-to-br from-pink-500 to-purple-600' },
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
      <div className="max-w-4xl mx-auto p-4">
        {/* Product Images */}
        <div className="mb-8">
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.6 }}
            className={`aspect-square rounded-2xl ${productImages.length > 0 ? '' : displayImages[selectedImage]} relative overflow-hidden mb-4`}
            style={productImages.length > 0 ? { backgroundImage: `url(${displayImages[selectedImage]})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
          >
            {/* Badges */}
            {displayProduct.featured && (
              <Badge className="absolute top-4 left-4 bg-brand-primary text-white">
                FEATURED
              </Badge>
            )}
            <Badge className="absolute top-4 right-4 bg-red-500 text-white">
              {Math.round(((displayProduct.price * 1.2 - displayProduct.price) / (displayProduct.price * 1.2)) * 100)}% OFF
            </Badge>

            {/* 360° View Button */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute bottom-4 right-4 bg-black/30 hover:bg-black/50 text-white"
            >
              <Eye className="h-4 w-4" />
            </Button>
          </motion.div>

          {/* Image Thumbnails */}
          <div className="flex gap-2">
            {displayImages.map((image, index) => (
              <button
                key={index}
                onClick={() => setSelectedImage(index)}
                className={`w-16 h-16 rounded-lg ${productImages.length > 0 ? '' : image} ${
                  selectedImage === index ? 'ring-2 ring-brand-primary' : ''
                }`}
                style={productImages.length > 0 ? { backgroundImage: `url(${image})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
              />
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          {/* Header */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.floor(reviews.length > 0 ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length : 4.5)
                      ? 'text-yellow-400 fill-current'
                      : 'text-gray-400'
                  }`}
                />
              ))}
              <span className="text-sm text-muted-foreground">
                {reviews.length > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) : '4.5'} ({reviews.length} reviews)
              </span>
            </div>
            
            <h1 className="text-2xl font-bold text-foreground mb-2">
              {displayProduct.name}
            </h1>
            
            <div className="flex items-center gap-3">
              <span className="text-2xl font-bold text-brand-primary">
                ₹{displayProduct.price}
              </span>
              <span className="text-lg text-muted-foreground line-through">
                ₹{Math.round(displayProduct.price * 1.2)}
              </span>
            </div>
          </div>

          {/* Description */}
          <p className="text-muted-foreground">
            {displayProduct.description}
          </p>

          {/* Features */}
          <div>
            <h3 className="font-semibold text-foreground mb-3">Features</h3>
            <div className="grid grid-cols-2 gap-2">
              {(displayProduct.features || fallbackProduct.features).map((feature, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-brand-primary rounded-full" />
                  {feature}
                </div>
              ))}
            </div>
          </div>

          {/* Specifications */}
          <div>
            <h3 className="font-semibold text-foreground mb-3">Specifications</h3>
            <div className="space-y-2">
              {Object.entries(displayProduct.specs || fallbackProduct.specifications).map(([key, value]) => (
                <div key={key} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{key}</span>
                  <span className="text-foreground">{String(value)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews Section */}
          {reviews.length > 0 && (
            <div>
              <h3 className="font-semibold text-foreground mb-3">Customer Reviews</h3>
              <div className="space-y-3">
                {reviews.slice(0, 3).map((review) => (
                  <div key={review.id} className="border border-border rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < review.rating
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-400'
                          }`}
                        />
                      ))}
                      <span className="text-sm text-muted-foreground">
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
          <div className="space-y-3 pt-4">
            <div className="flex gap-3">
              <Button
                onClick={handleBuyNow}
                className="btn-neon flex-1 shock-pulse"
                disabled={!displayProduct.inStock}
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                {displayProduct.inStock ? 'Buy Now' : 'Out of Stock'}
              </Button>
              <Button
                onClick={() => setShowSelectLensesModal(true)}
                variant="outline"
                className="btn-ghost-neon px-6"
                disabled={!displayProduct.inStock}
              >
                <Glasses className="h-4 w-4 mr-2" />
                Choose Lens
              </Button>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setIsWishlisted(!isWishlisted)}
                className={isWishlisted ? 'text-red-500' : 'btn-ghost-neon'}
              >
                <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </Button>
              <Button variant="outline" size="icon" className="btn-ghost-neon">
                <Share className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <div className="mt-16">
          <h3 className="text-xl font-bold text-foreground mb-6">
            You might also like
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {relatedProducts.map((relatedProduct) => (
              <div
                key={relatedProduct.id}
                className={`aspect-square rounded-xl ${relatedProduct.image} relative overflow-hidden cursor-pointer product-card`}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-4 left-4 text-white">
                  <h4 className="font-semibold">{relatedProduct.name}</h4>
                  <p className="text-sm">${relatedProduct.price}</p>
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