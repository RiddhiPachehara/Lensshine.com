import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Upload, Edit, Trash2, Eye, EyeOff, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface HeroBanner {
  id: string;
  title: string;
  subtitle: string;
  image_url: string;
  link_url: string;
  position: number;
  is_active: boolean;
}

const HeroBannerManager = () => {
  const { toast } = useToast();
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingBanner, setEditingBanner] = useState<HeroBanner | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    link_url: '',
    image: null as File | null
  });

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      const { data, error } = await supabase
        .from('hero_banners')
        .select('*')
        .order('position');
      
      if (error) throw error;
      setBanners(data || []);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load hero banners",
        variant: "destructive"
      });
    }
  };

  const uploadImage = async (file: File) => {
    const fileName = `hero-${Date.now()}-${file.name}`;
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
      let imageUrl = editingBanner?.image_url || '';
      
      if (formData.image) {
        imageUrl = await uploadImage(formData.image);
      }

      const bannerData = {
        title: formData.title,
        subtitle: formData.subtitle,
        image_url: imageUrl,
        link_url: formData.link_url,
        position: editingBanner?.position || banners.length
      };

      if (editingBanner) {
        const { error } = await supabase
          .from('hero_banners')
          .update(bannerData)
          .eq('id', editingBanner.id);
        
        if (error) throw error;
        toast({ title: "Success", description: "Hero banner updated" });
      } else {
        const { error } = await supabase
          .from('hero_banners')
          .insert(bannerData);
        
        if (error) throw error;
        toast({ title: "Success", description: "Hero banner created" });
      }

      setFormData({ title: '', subtitle: '', link_url: '', image: null });
      setEditingBanner(null);
      setShowForm(false);
      fetchBanners();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save hero banner",
        variant: "destructive"
      });
    }

    setLoading(false);
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('hero_banners')
        .update({ is_active: !isActive })
        .eq('id', id);
      
      if (error) throw error;
      fetchBanners();
      toast({ title: "Success", description: "Banner status updated" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update banner status",
        variant: "destructive"
      });
    }
  };

  const deleteBanner = async (id: string) => {
    try {
      const { error } = await supabase
        .from('hero_banners')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      fetchBanners();
      toast({ title: "Success", description: "Banner deleted" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete banner",
        variant: "destructive"
      });
    }
  };

  const startEdit = (banner: HeroBanner) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title,
      subtitle: banner.subtitle,
      link_url: banner.link_url,
      image: null
    });
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
          Hero Banner Management
        </h3>
        <Button 
          onClick={() => setShowForm(!showForm)}
          className="bg-sky-500 hover:bg-sky-600 text-white"
        >
          <Upload className="h-4 w-4 mr-2" />
          Add Banner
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
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="Banner title"
                />
              </div>
              <div>
                <Label htmlFor="subtitle">Subtitle</Label>
                <Input
                  id="subtitle"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({...formData, subtitle: e.target.value})}
                  placeholder="Banner subtitle"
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
                <Label htmlFor="image">Image</Label>
                <Input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFormData({...formData, image: e.target.files?.[0] || null})}
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Button type="submit" disabled={loading}>
                {loading ? 'Saving...' : editingBanner ? 'Update' : 'Create'}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => {
                  setShowForm(false);
                  setEditingBanner(null);
                  setFormData({ title: '', subtitle: '', link_url: '', image: null });
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="grid gap-4">
        {banners.map((banner) => (
          <motion.div
            key={banner.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center gap-4">
              <GripVertical className="h-5 w-5 text-gray-400 cursor-move" />
              <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                <div className="space-y-1">
                  <h4 className="font-medium text-gray-900 dark:text-white">{banner.title}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{banner.subtitle}</p>
                </div>
                <div className="h-16 w-24 bg-gray-100 dark:bg-gray-700 rounded overflow-hidden">
                  <img 
                    src={banner.image_url} 
                    alt={banner.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Position: {banner.position}
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleActive(banner.id, banner.is_active)}
                  >
                    {banner.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => startEdit(banner)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => deleteBanner(banner.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default HeroBannerManager;