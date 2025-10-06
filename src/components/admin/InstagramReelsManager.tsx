import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, GripVertical, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface InstagramReel {
  id: string;
  instagram_url: string;
  thumbnail_url: string;
  position: number;
  is_active: boolean;
}

const InstagramReelsManager = () => {
  const { toast } = useToast();
  const [reels, setReels] = useState<InstagramReel[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingReel, setEditingReel] = useState<InstagramReel | null>(null);
  const [formData, setFormData] = useState({
    instagram_url: '',
    thumbnail_url: ''
  });

  useEffect(() => {
    fetchReels();
  }, []);

  const fetchReels = async () => {
    try {
      const { data, error } = await supabase
        .from('instagram_reels')
        .select('*')
        .order('position');
      
      if (error) throw error;
      setReels(data || []);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load Instagram reels",
        variant: "destructive"
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const reelData = {
        instagram_url: formData.instagram_url,
        thumbnail_url: formData.thumbnail_url,
        position: editingReel?.position || reels.length
      };

      if (editingReel) {
        const { error } = await supabase
          .from('instagram_reels')
          .update(reelData)
          .eq('id', editingReel.id);
        
        if (error) throw error;
        toast({ title: "Success", description: "Instagram reel updated" });
      } else {
        const { error } = await supabase
          .from('instagram_reels')
          .insert(reelData);
        
        if (error) throw error;
        toast({ title: "Success", description: "Instagram reel added" });
      }

      setFormData({ instagram_url: '', thumbnail_url: '' });
      setEditingReel(null);
      setShowForm(false);
      fetchReels();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save Instagram reel",
        variant: "destructive"
      });
    }

    setLoading(false);
  };

  const deleteReel = async (id: string) => {
    try {
      const { error } = await supabase
        .from('instagram_reels')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      fetchReels();
      toast({ title: "Success", description: "Reel deleted" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete reel",
        variant: "destructive"
      });
    }
  };

  const startEdit = (reel: InstagramReel) => {
    setEditingReel(reel);
    setFormData({
      instagram_url: reel.instagram_url,
      thumbnail_url: reel.thumbnail_url
    });
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
          Instagram Reels Manager
        </h3>
        <Button 
          onClick={() => setShowForm(!showForm)}
          className="bg-sky-500 hover:bg-sky-600 text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Reel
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
                <Label htmlFor="instagram_url">Instagram URL</Label>
                <Input
                  id="instagram_url"
                  value={formData.instagram_url}
                  onChange={(e) => setFormData({...formData, instagram_url: e.target.value})}
                  placeholder="https://www.instagram.com/reel/..."
                  required
                />
              </div>
              <div>
                <Label htmlFor="thumbnail_url">Thumbnail URL</Label>
                <Input
                  id="thumbnail_url"
                  value={formData.thumbnail_url}
                  onChange={(e) => setFormData({...formData, thumbnail_url: e.target.value})}
                  placeholder="https://example.com/thumbnail.jpg"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Button type="submit" disabled={loading}>
                {loading ? 'Saving...' : editingReel ? 'Update' : 'Add'}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => {
                  setShowForm(false);
                  setEditingReel(null);
                  setFormData({ instagram_url: '', thumbnail_url: '' });
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="grid gap-4">
        {reels.map((reel) => (
          <motion.div
            key={reel.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center gap-4">
              <GripVertical className="h-5 w-5 text-gray-400 cursor-move" />
              <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                <div className="space-y-1">
                  <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                    {reel.instagram_url}
                  </p>
                  <p className="text-xs text-gray-500">Position: {reel.position}</p>
                </div>
                <div className="h-16 w-16 bg-gray-100 dark:bg-gray-700 rounded overflow-hidden">
                  {reel.thumbnail_url && (
                    <img 
                      src={reel.thumbnail_url} 
                      alt="Reel thumbnail"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div>
                  <a 
                    href={reel.instagram_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sky-500 hover:text-sky-600 text-sm"
                  >
                    View Reel <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => startEdit(reel)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => deleteReel(reel.id)}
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

export default InstagramReelsManager;