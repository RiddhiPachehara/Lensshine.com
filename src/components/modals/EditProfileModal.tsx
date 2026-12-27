import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, User, Image, Save, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/useAuth';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
];

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose }) => {
  const { user, profile, updateProfile } = useAuth();
  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen && (profile || user)) {
      setFullName(profile?.full_name || user?.user_metadata?.full_name || '');
      setAvatarUrl(profile?.avatar_url || user?.user_metadata?.avatar_url || '');
    }
  }, [isOpen, profile, user]);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;

    setIsSaving(true);
    const res = await updateProfile({
      full_name: fullName.trim(),
      avatar_url: avatarUrl.trim() || undefined
    });
    setIsSaving(false);

    if (!res.error) {
      onClose();
    }
  };

  const displayName = fullName.trim() || profile?.full_name || user?.email || 'User';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
      />

      {/* Modal Dialog */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 15 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-md bg-card border border-border rounded-lg shadow-2xl p-6 z-10"
      >
        {/* Close Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground rounded-full h-8 w-8"
        >
          <X className="h-4 w-4" />
        </Button>

        {/* Title */}
        <div className="mb-6">
          <h2 className="font-serif text-2xl font-medium text-foreground">Edit Profile</h2>
          <p className="text-muted-foreground text-xs sm:text-sm mt-0.5">
            Update your account details and avatar
          </p>
        </div>

        {/* Current Avatar Preview */}
        <div className="flex flex-col items-center justify-center mb-6">
          <Avatar className="h-20 w-20 ring-4 ring-brand-primary/20 mb-3 shadow-md">
            <AvatarImage src={avatarUrl} alt={displayName} />
            <AvatarFallback className="bg-brand-primary text-brand-dark font-bold text-xl">
              {displayName.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          {/* Quick preset selector */}
          <p className="text-xs text-muted-foreground mb-2">Choose an avatar style or paste a custom URL:</p>
          <div className="flex items-center gap-2 overflow-x-auto py-1 max-w-full">
            {PRESET_AVATARS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setAvatarUrl(preset)}
                className={`relative rounded-full overflow-hidden w-9 h-9 border-2 transition-transform hover:scale-105 ${
                  avatarUrl === preset ? 'border-brand-primary ring-2 ring-brand-primary/40 scale-105' : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                <img src={preset} alt={`Avatar option ${idx + 1}`} className="w-full h-full object-cover" />
                {avatarUrl === preset && (
                  <div className="absolute inset-0 bg-brand-primary/30 flex items-center justify-center text-brand-dark">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Full Name</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Enter your name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="pl-9 h-10 bg-background text-sm rounded-xl border-border/60 focus:border-brand-primary"
                required
              />
            </div>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Custom Avatar URL (optional)</Label>
            <div className="relative">
              <Image className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="url"
                placeholder="https://example.com/avatar.jpg"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                className="pl-9 h-10 bg-background text-sm rounded-xl border-border/60 focus:border-brand-primary"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Email (Cannot be changed)</Label>
            <Input
              type="email"
              value={user?.email || ''}
              disabled
              className="h-10 bg-muted/50 text-muted-foreground text-sm rounded-xl border-border/40 cursor-not-allowed"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="submit"
              disabled={isSaving || !fullName.trim()}
              className="flex-1 btn-neon h-10 text-xs uppercase tracking-[0.14em] rounded-sm"
            >
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="btn-ghost-neon h-10 text-xs uppercase tracking-[0.14em] rounded-sm px-5"
            >
              Cancel
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
