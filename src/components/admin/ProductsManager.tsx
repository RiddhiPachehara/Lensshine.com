import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Eye, EyeOff, X, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { formatINR } from '@/lib/currency';
import {
  AUDIENCE_OPTIONS,
  AudienceKey,
  buildSpecsWithAudienceFallback,
  extractProductSpecs,
  getAudienceLabel,
  getProductAudiences,
  getProductStock,
  isMissingSchemaError,
} from '@/lib/product';

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  currency: string | null;
  stock: number | null;
  featured: boolean | null;
  category_id: string | null;
  specs: any;
  audience?: AudienceKey[] | null;
  product_images?: { path: string; position: number | null }[];
  created_at: string | null;
  updated_at: string | null;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

const ProductsManager = () => {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '10',
    category_id: 'none',
    audience: [] as AudienceKey[],
    featured: false,
    specs: '',
    reviewText: '',
    reviewRating: 5,
  });

  useEffect(() => {
    void fetchProducts();
    void fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*, product_images(path, position)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProducts((data as Product[]) || []);
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to load products',
        variant: 'destructive',
      });
    }
  };

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const toggleAudience = (key: AudienceKey) => {
    setFormData((prev) => ({
      ...prev,
      audience: prev.audience.includes(key)
        ? prev.audience.filter((k) => k !== key)
        : [...prev.audience, key],
    }));
  };

  const uploadProductImages = async (productId: string) => {
    const uploadedImages: string[] = [];

    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i];
      const fileName = `product-${productId}-${Date.now()}-${i}.${file.name.split('.').pop()}`;

      const { error: uploadError } = await supabase.storage
        .from('admin-uploads')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from('admin-uploads').getPublicUrl(fileName);

      const { error: imageError } = await supabase.from('product_images').insert({
        product_id: productId,
        path: publicUrl,
        alt_text: `${formData.name} image ${i + 1}`,
        position: i,
      });

      if (imageError) throw imageError;
      uploadedImages.push(publicUrl);
    }

    return uploadedImages;
  };

  const createDemoReview = async (productId: string) => {
    if (!formData.reviewText.trim()) return;

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from('reviews').insert({
      product_id: productId,
      user_id: user.id,
      content: formData.reviewText,
      rating: formData.reviewRating,
    });

    if (error) throw error;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const parsedPrice = parseFloat(formData.price);
      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        toast({
          title: 'Invalid price',
          description: 'Please enter a valid non-negative price in INR.',
          variant: 'destructive',
        });
        setLoading(false);
        return;
      }

      const rawStock = formData.stock.trim();
      const parsedStock = rawStock === '' ? 0 : parseInt(rawStock, 10);
      if (!Number.isFinite(parsedStock) || parsedStock < 0) {
        toast({
          title: 'Invalid stock quantity',
          description: 'Stock quantity must be 0 or a positive integer.',
          variant: 'destructive',
        });
        setLoading(false);
        return;
      }

      // Parse specs — accept both JSON object and plain multi-line text
      let parsedSpecs: any = null;
      if (formData.specs?.trim()) {
        try {
          parsedSpecs = JSON.parse(formData.specs);
        } catch {
          parsedSpecs = formData.specs.trim();
        }
      }

      const baseProductData: Record<string, any> = {
        name: formData.name.trim(),
        description: formData.description,
        price: parsedPrice,
        stock: parsedStock,
        category_id: formData.category_id === 'none' ? null : formData.category_id,
        featured: Boolean(formData.featured),
        specs: parsedSpecs,
        currency: 'INR',
      };

      const slug = formData.name
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '');

      let productId: string;

      if (editingProduct) {
        // Attempt dedicated `audience` column first
        let { error } = await supabase
          .from('products')
          .update({
            ...baseProductData,
            audience: formData.audience,
          } as any)
          .eq('id', editingProduct.id);

        // Fallback seamlessly if migration hasn't added `products.audience` yet
        if (error && isMissingSchemaError(error, 'audience')) {
          const retry = await supabase
            .from('products')
            .update({
              ...baseProductData,
              specs: buildSpecsWithAudienceFallback(parsedSpecs, formData.audience),
            })
            .eq('id', editingProduct.id);
          error = retry.error;
        }

        if (error) throw error;
        productId = editingProduct.id;
        toast({ title: 'Success', description: 'Product updated successfully' });
      } else {
        let { data, error } = await supabase
          .from('products')
          .insert([
            {
              ...baseProductData,
              audience: formData.audience,
              slug,
            } as any,
          ])
          .select()
          .single();

        if (error && isMissingSchemaError(error, 'audience')) {
          const retry = await supabase
            .from('products')
            .insert([
              {
                ...baseProductData,
                specs: buildSpecsWithAudienceFallback(parsedSpecs, formData.audience),
                slug,
              },
            ])
            .select()
            .single();
          data = retry.data;
          error = retry.error;
        }

        if (error) throw error;
        productId = data.id;
        toast({ title: 'Success', description: 'Product created successfully' });
      }

      if (imageFiles.length > 0) {
        await uploadProductImages(productId);
      }

      if (formData.reviewText.trim()) {
        await createDemoReview(productId);
      }

      resetForm();
      void fetchProducts();
    } catch (error: any) {
      console.error('Error saving product:', error);
      toast({
        title: 'Error',
        description: error?.message || 'Failed to save product',
        variant: 'destructive',
      });
    }

    setLoading(false);
  };

  const deleteProduct = async (id: string) => {
    try {
      await supabase.from('product_images').delete().eq('product_id', id);

      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;

      void fetchProducts();
      toast({ title: 'Success', description: 'Product deleted successfully' });
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to delete product',
        variant: 'destructive',
      });
    }
  };

  const toggleFeatured = async (id: string, featured: boolean | null) => {
    try {
      const { error } = await supabase
        .from('products')
        .update({ featured: !featured })
        .eq('id', id);

      if (error) throw error;
      void fetchProducts();
      toast({ title: 'Success', description: 'Product updated successfully' });
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to update product',
        variant: 'destructive',
      });
    }
  };

  const startEdit = (product: Product) => {
    setEditingProduct(product);

    // Format specs cleanly without double-quoting plain text strings
    const specsInfo = extractProductSpecs(product.specs);
    let specsInput = '';
    if (specsInfo.type === 'entries') {
      specsInput = JSON.stringify(Object.fromEntries(specsInfo.entries), null, 2);
    } else if (specsInfo.type === 'text') {
      specsInput = specsInfo.text;
    }

    setFormData({
      name: product.name,
      description: product.description || '',
      price: String(product.price),
      stock: String(getProductStock(product)),
      category_id: product.category_id || 'none',
      audience: getProductAudiences(product),
      featured: Boolean(product.featured),
      specs: specsInput,
      reviewText: '',
      reviewRating: 5,
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      stock: '10',
      category_id: 'none',
      audience: [],
      featured: false,
      specs: '',
      reviewText: '',
      reviewRating: 5,
    });
    setEditingProduct(null);
    setShowForm(false);
    setImageFiles([]);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length + imageFiles.length > 5) {
      toast({
        title: 'Error',
        description: 'Maximum 5 images allowed',
        variant: 'destructive',
      });
      return;
    }
    setImageFiles([...imageFiles, ...files]);
  };

  const removeImage = (index: number) => {
    setImageFiles(imageFiles.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="font-serif text-xl font-medium text-foreground">
          Products Manager
        </h3>
        <Button
          onClick={() => {
            if (showForm) resetForm();
            else setShowForm(true);
          }}
          className="btn-neon rounded-sm text-xs uppercase tracking-[0.14em]"
        >
          <Plus className="h-4 w-4 mr-2" />
          {showForm ? 'Close Form' : 'Add Product'}
        </Button>
      </div>

      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-md p-6 border border-border"
        >
          <h4 className="font-serif text-lg font-medium text-foreground mb-4">
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </h4>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter product name"
                  required
                  className="mt-1 bg-background"
                />
              </div>
              <div>
                <Label htmlFor="price">Price (INR ₹) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="e.g. 699"
                  required
                  className="mt-1 bg-background"
                />
              </div>
              <div>
                <Label htmlFor="stock">Stock Quantity *</Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  placeholder="Enter available stock quantity"
                  className="mt-1 bg-background"
                />
              </div>
              <div>
                <Label htmlFor="category">Product Type Category</Label>
                <Select
                  value={formData.category_id}
                  onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                >
                  <SelectTrigger className="mt-1 bg-background">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No category</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Audience / Gender Multi-Select */}
            <div className="border border-border rounded-sm p-4 bg-secondary/40">
              <Label className="block mb-2.5 text-xs uppercase tracking-[0.14em] text-primary font-semibold">
                Customer Audience (select one or more)
              </Label>
              <div className="flex flex-wrap gap-4">
                {AUDIENCE_OPTIONS.map((opt) => {
                  const checked = formData.audience.includes(opt.key);
                  return (
                    <label
                      key={opt.key}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-sm border text-sm cursor-pointer transition-colors ${
                        checked
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-background text-foreground border-border hover:border-primary/60'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAudience(opt.key)}
                        className="sr-only"
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
              <p className="text-[11px] text-muted-foreground mt-2">
                Select Men + Women for unisex frames. Kids products only appear in Kids&apos; Eyewear when Kids is selected.
              </p>
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter product description"
                rows={4}
                className="mt-1 bg-background"
              />
            </div>

            <div>
              <Label htmlFor="specs">Specifications (plain text or JSON object)</Label>
              <Textarea
                id="specs"
                value={formData.specs}
                onChange={(e) => setFormData({ ...formData, specs: e.target.value })}
                placeholder='{"Frame Material": "Titanium", "Frame Width": "131 mm"}'
                rows={3}
                className="mt-1 bg-background"
              />
            </div>

            <div>
              <Label htmlFor="images">Product Images (Up to 5)</Label>
              <Input
                id="images"
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="mt-1 bg-background"
              />
              {imageFiles.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {imageFiles.map((file, index) => (
                    <div key={index} className="relative">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`Preview ${index + 1}`}
                        className="w-16 h-16 object-cover rounded border border-border"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 w-5 h-5 p-0"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-border pt-4">
              <h4 className="text-sm font-medium mb-3">Add Review (Optional)</h4>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="reviewText">Review Text</Label>
                  <Textarea
                    id="reviewText"
                    value={formData.reviewText}
                    onChange={(e) => setFormData({ ...formData, reviewText: e.target.value })}
                    placeholder="Write a review for this product"
                    rows={2}
                    className="mt-1 bg-background"
                  />
                </div>
                <div>
                  <Label htmlFor="reviewRating">Rating</Label>
                  <Select
                    value={formData.reviewRating.toString()}
                    onValueChange={(value) => setFormData({ ...formData, reviewRating: parseInt(value, 10) })}
                  >
                    <SelectTrigger className="w-32 mt-1 bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <SelectItem key={rating} value={rating.toString()}>
                          {rating} <Star className="h-3 w-3 inline ml-1" />
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  className="rounded border-border"
                />
                <span>Featured Product</span>
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={loading} className="btn-neon rounded-sm text-xs uppercase tracking-[0.14em]">
                {loading ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
              </Button>
              <Button type="button" variant="outline" onClick={resetForm} className="btn-ghost-neon rounded-sm text-xs uppercase tracking-[0.14em]">
                Cancel
              </Button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="grid gap-3">
        {products.map((product) => {
          const stockCount = getProductStock(product);
          const inStock = stockCount > 0;
          const audiences = getProductAudiences(product);
          const sortedImages = (product.product_images || [])
            .slice()
            .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
          const thumb = sortedImages[0]?.path;

          return (
            <motion.div
              key={product.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-card rounded-md p-4 border border-border"
            >
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-16 h-16 bg-secondary rounded-sm overflow-hidden shrink-0 border border-border/60 flex items-center justify-center">
                  {thumb ? (
                    <img src={thumb} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-[10px] text-muted-foreground">No Image</span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="font-serif text-base font-medium text-foreground truncate">
                        {product.name}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                        {product.description || 'No description'}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-2 text-xs">
                        <span className="font-semibold text-foreground tabular-nums">
                          {formatINR(product.price)}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-sm border font-medium tabular-nums ${
                            inStock
                              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                              : 'bg-destructive/10 text-destructive border-destructive/30'
                          }`}
                        >
                          {inStock ? `In Stock (${stockCount})` : 'Out of Stock (0)'}
                        </span>
                        {audiences.map((aud) => (
                          <span
                            key={aud}
                            className="bg-secondary text-foreground border border-border px-2 py-0.5 rounded-sm text-[11px]"
                          >
                            {getAudienceLabel(aud)}
                          </span>
                        ))}
                        {product.featured && (
                          <span className="bg-accent text-foreground border border-primary/30 px-2 py-0.5 rounded-sm text-[11px]">
                            Featured
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-1.5 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleFeatured(product.id, product.featured)}
                        title={product.featured ? 'Unfeature' : 'Feature'}
                      >
                        {product.featured ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => startEdit(product)}
                        title="Edit product"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => deleteProduct(product.id)}
                        className="text-destructive hover:text-destructive/80"
                        title="Delete product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}

        {products.length === 0 && (
          <div className="text-center py-10 text-muted-foreground text-sm border border-border rounded-md bg-card">
            No products added yet
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsManager;
