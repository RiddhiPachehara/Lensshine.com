-- Create tables for admin content management

-- Hero banners table
CREATE TABLE public.hero_banners (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT,
  subtitle TEXT,
  image_url TEXT NOT NULL,
  link_url TEXT,
  position INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Instagram reels table
CREATE TABLE public.instagram_reels (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  instagram_url TEXT NOT NULL,
  thumbnail_url TEXT,
  position INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Section content table for different homepage sections
CREATE TABLE public.section_content (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  section_type TEXT NOT NULL, -- 'exclusively_at_lensshine', 'most_loved', 'todays_mood', 'featured_products', 'trending_now', 'collections_explore', 'eyeglasses', 'sunglasses'
  title TEXT,
  subtitle TEXT,
  media_url TEXT NOT NULL, -- image or video URL
  media_type TEXT NOT NULL DEFAULT 'image', -- 'image' or 'video'
  link_url TEXT,
  product_id UUID,
  position INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.hero_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.instagram_reels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.section_content ENABLE ROW LEVEL SECURITY;

-- Admin-only access policies
CREATE POLICY "Admins can manage hero banners" ON public.hero_banners
FOR ALL USING (public.is_lensshine_admin());

CREATE POLICY "Anyone can view hero banners" ON public.hero_banners
FOR SELECT USING (true);

CREATE POLICY "Admins can manage instagram reels" ON public.instagram_reels
FOR ALL USING (public.is_lensshine_admin());

CREATE POLICY "Anyone can view instagram reels" ON public.instagram_reels
FOR SELECT USING (true);

CREATE POLICY "Admins can manage section content" ON public.section_content
FOR ALL USING (public.is_lensshine_admin());

CREATE POLICY "Anyone can view section content" ON public.section_content
FOR SELECT USING (true);

-- Create storage bucket for admin uploads
INSERT INTO storage.buckets (id, name, public) VALUES ('admin-uploads', 'admin-uploads', true);

-- Storage policies for admin uploads
CREATE POLICY "Admins can upload files" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'admin-uploads' AND public.is_lensshine_admin());

CREATE POLICY "Admins can update files" ON storage.objects
FOR UPDATE USING (bucket_id = 'admin-uploads' AND public.is_lensshine_admin());

CREATE POLICY "Admins can delete files" ON storage.objects
FOR DELETE USING (bucket_id = 'admin-uploads' AND public.is_lensshine_admin());

CREATE POLICY "Anyone can view admin uploads" ON storage.objects
FOR SELECT USING (bucket_id = 'admin-uploads');

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_hero_banners_updated_at
  BEFORE UPDATE ON public.hero_banners
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_instagram_reels_updated_at
  BEFORE UPDATE ON public.instagram_reels
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_section_content_updated_at
  BEFORE UPDATE ON public.section_content
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();