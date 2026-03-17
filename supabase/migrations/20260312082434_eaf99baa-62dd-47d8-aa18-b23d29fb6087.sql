-- Create photos table
CREATE TABLE public.photos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT 'Unknown',
  date TEXT NOT NULL,
  likes INTEGER NOT NULL DEFAULT 0,
  comments INTEGER NOT NULL DEFAULT 0,
  color TEXT NOT NULL DEFAULT 'from-primary to-accent',
  uploaded_by TEXT NOT NULL DEFAULT 'Anonymous',
  family_id TEXT NOT NULL DEFAULT '1',
  family_name TEXT NOT NULL DEFAULT 'Dukundane Family',
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.photos ENABLE ROW LEVEL SECURITY;

-- Everyone can view all photos
CREATE POLICY "Photos are viewable by everyone"
  ON public.photos FOR SELECT
  USING (true);

-- Anyone can insert photos (no auth required for now)
CREATE POLICY "Anyone can upload photos"
  ON public.photos FOR INSERT
  WITH CHECK (true);

-- Create storage bucket for photo files
INSERT INTO storage.buckets (id, name, public)
VALUES ('photos', 'photos', true);

-- Anyone can view photos in storage
CREATE POLICY "Photo files are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'photos');

-- Anyone can upload photos to storage
CREATE POLICY "Anyone can upload photo files"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'photos');