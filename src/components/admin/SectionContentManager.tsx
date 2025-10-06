import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Upload, Edit, Trash2, Eye, EyeOff, GripVertical, Image, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface SectionContent {
  id: string;
  section_type: string;
  title: string;
  subtitle: string;
  media_url: string;
  media_type: 'image' | 'video';
  link_url: string;
  product_id: string;
  position: number;
  is_active: boolean;
}

interface Product {
  id: string;
  name: string;
}

const SECTION_TYPES = [
  { value: 'exclusively_at_lensshine', label: 'Exclusively at Lensshine' },
  { value: 'most_loved', label: 'Most Loved' },
  { value: 'todays_mood', label: "Today's Mood Look" },
  { value: 'featured_products', label: 'Featured Products' },
  { value: 'trending_now', label: 'Trending Now' },
  { value: 'collections_explore', label: 'Collections to Explore' },
  { value: 'eyeglasses', label: 'Eyeglasses' },
  { value: 'sunglasses', label: 'Sunglasses' }
];

const SectionContentManager = () => {
  const { toast } = useToast();
  const [contents, setContents] = useState<SectionContent[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingContent, setEditingContent] = useState<SectionContent | null>(null);
  const [activeSection, setActiveSection] = useState(SECTION_TYPES[0].value);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    link_url: '',
    product_id: '',
    media_type: 'image' as 'image' | 'video',
    media: null as File | null
  });

  useEffect(() => {
    fetchContents();
    fetchProducts();
  }, []);

  const fetchContents = async () => {
    try {
      const { data, error } = await supabase
        .from('section_content')
        .select('*')
        .order('section_type', { ascending: true })
        .order('position', { ascending: true });
      
      if (error) throw error;
      setContents((data || []).map(item => ({
        ...item,
        media_type: item.media_type as 'image' | 'video'
      })));
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load section content",
        variant: "destructive"
      });
    }
  };

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('id, name')
        .order('name');
      
      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Failed to load products:', error);
    }
  };

  const uploadMedia = async (file: File) => {
    const fileName = `section-${Date.now()}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from('admin-uploads')
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('admin-uploads')
      .getPublicUrl(fileName);

    return publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let mediaUrl = editingContent?.media_url || '';
      
      if (formData.media) {
        mediaUrl = await uploadMedia(formData.media);
      }

      const contentData = {
        section_type: activeSection,
        title: formData.title,
        subtitle: formData.subtitle,
        media_url: mediaUrl,
        media_type: formData.media_type,
        link_url: formData.link_url,
        product_id: formData.product_id === 'none' ? null : formData.product_id || null,
        position: editingContent?.position || getNextPosition()
      };

      if (editingContent) {
        const { error } = await supabase
          .from('section_content')
          .update(contentData)
          .eq('id', editingContent.id);
        
        if (error) throw error;
        toast({ title: "Success", description: "Content updated" });
      } else {
        const { error } = await supabase
          .from('section_content')
          .insert(contentData);
        
        if (error) throw error;
        toast({ title: "Success", description: "Content created" });
      }

      resetForm();
      fetchContents();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save content",
        variant: "destructive"
      });
    }

    setLoading(false);
  };

  const getNextPosition = () => {
    const sectionContents = contents.filter(c => c.section_type === activeSection);
    return sectionContents.length;
  };

  const resetForm = () => {
    setFormData({
      title: '',
      subtitle: '',
      link_url: '',
      product_id: 'none',
      media_type: 'image',
      media: null
    });
    setEditingContent(null);
    setShowForm(false);
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('section_content')
        .update({ is_active: !isActive })
        .eq('id', id);
      
      if (error) throw error;
      fetchContents();
      toast({ title: "Success", description: "Content status updated" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update content status",
        variant: "destructive"
      });
    }
  };

  const deleteContent = async (id: string) => {
    try {
      const { error } = await supabase
        .from('section_content')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      fetchContents();
      toast({ title: "Success", description: "Content deleted" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete content",
        variant: "destructive"
      });
    }
  };

  const startEdit = (content: SectionContent) => {
    setEditingContent(content);
    setActiveSection(content.section_type);
    setFormData({
      title: content.title,
      subtitle: content.subtitle,
      link_url: content.link_url,
      product_id: content.product_id || 'none',
      media_type: content.media_type,
      media: null
    });
    setShowForm(true);
  };

  const getSectionContents = (sectionType: string) => {
    return contents.filter(c => c.section_type === sectionType);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
          Section Content Manager
        </h3>
        <Button 
          onClick={() => setShowForm(!showForm)}
          className="bg-sky-500 hover:bg-sky-600 text-white"
        >
          <Upload className="h-4 w-4 mr-2" />
          Add Content
        </Button>
      </div>

      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="section">Section</Label>
                <Select value={activeSection} onValueChange={setActiveSection}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select section" />
                  </SelectTrigger>
                  <SelectContent>
                    {SECTION_TYPES.map((section) => (
                      <SelectItem key={section.value} value={section.value}>
                        {section.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="media_type">Media Type</Label>
                <Select 
                  value={formData.media_type} 
                  onValueChange={(value: 'image' | 'video') => setFormData({...formData, media_type: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="image">Image</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="Content title"
                />
              </div>
              <div>
                <Label htmlFor="subtitle">Subtitle</Label>
                <Input
                  id="subtitle"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({...formData, subtitle: e.target.value})}
                  placeholder="Content subtitle"
                />
              </div>
              <div>
                <Label htmlFor="link_url">Link URL</Label>
                <Input
                  id="link_url"
                  value={formData.link_url}
                  onChange={(e) => setFormData({...formData, link_url: e.target.value})}
                  placeholder="https://..."
                />
              </div>
              <div>
                <Label htmlFor="product_id">Linked Product (Optional)</Label>
                <Select 
                  value={formData.product_id} 
                  onValueChange={(value) => setFormData({...formData, product_id: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No product</SelectItem>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="media">
                  {formData.media_type === 'image' ? 'Image' : 'Video'}
                </Label>
                <Input
                  id="media"
                  type="file"
                  accept={formData.media_type === 'image' ? 'image/*' : 'video/*'}
                  onChange={(e) => setFormData({...formData, media: e.target.files?.[0] || null})}
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Button type="submit" disabled={loading}>
                {loading ? 'Saving...' : editingContent ? 'Update' : 'Create'}
              </Button>
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
            </div>
          </form>
        </motion.div>
      )}

      <Tabs value={activeSection} onValueChange={setActiveSection}>
        <TabsList className="grid grid-cols-4 lg:grid-cols-8 w-full">
          {SECTION_TYPES.map((section) => (
            <TabsTrigger key={section.value} value={section.value} className="text-xs">
              {section.label.split(' ')[0]}
            </TabsTrigger>
          ))}
        </TabsList>

        {SECTION_TYPES.map((section) => (
          <TabsContent key={section.value} value={section.value} className="space-y-4">
            <h4 className="text-lg font-medium text-gray-900 dark:text-white">
              {section.label}
            </h4>
            
            <div className="grid gap-4">
              {getSectionContents(section.value).map((content) => (
                <motion.div
                  key={content.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex items-center gap-4">
                    <GripVertical className="h-5 w-5 text-gray-400 cursor-move" />
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                      <div className="space-y-1">
                        <h5 className="font-medium text-gray-900 dark:text-white">{content.title}</h5>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{content.subtitle}</p>
                      </div>
                      <div className="h-16 w-20 bg-gray-100 dark:bg-gray-700 rounded overflow-hidden relative">
                        {content.media_type === 'image' ? (
                          <img 
                            src={content.media_url} 
                            alt={content.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Video className="h-6 w-6 text-gray-500" />
                          </div>
                        )}
                        <div className="absolute top-1 right-1">
                          {content.media_type === 'image' ? (
                            <Image className="h-3 w-3 text-white" />
                          ) : (
                            <Video className="h-3 w-3 text-white" />
                          )}
                        </div>
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Position: {content.position}
                      </div>
                      <div className="text-sm">
                        {content.link_url && (
                          <p className="text-sky-500 truncate">{content.link_url}</p>
                        )}
                        {content.product_id && (
                          <p className="text-green-600">Linked to product</p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleActive(content.id, content.is_active)}
                        >
                          {content.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => startEdit(content)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deleteContent(content.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {getSectionContents(section.value).length === 0 && (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No content added yet for this section
                </div>
              )}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default SectionContentManager;