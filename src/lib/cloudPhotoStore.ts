import { supabase } from '@/integrations/supabase/client';

export interface CloudPhoto {
  id: string;
  title: string;
  location: string;
  date: string;
  likes: number;
  comments: number;
  color: string;
  uploaded_by: string;
  family_id: string;
  family_name: string;
  image_url: string | null;
  created_at: string;
}

export const fetchAllPhotos = async (): Promise<CloudPhoto[]> => {
  const { data, error } = await supabase
    .from('photos')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching photos:', error);
    return [];
  }
  return data || [];
};

export const uploadMediaFile = async (file: File): Promise<string | null> => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`;
  const filePath = `uploads/${fileName}`;

  const { error } = await supabase.storage
    .from('photos')
    .upload(filePath, file);

  if (error) {
    console.error('Error uploading file:', error);
    return null;
  }

  const { data } = supabase.storage
    .from('photos')
    .getPublicUrl(filePath);

  return data.publicUrl;
};

export const insertPhoto = async (photo: Omit<CloudPhoto, 'id' | 'created_at'>): Promise<CloudPhoto | null> => {
  const { data, error } = await supabase
    .from('photos')
    .insert(photo)
    .select()
    .single();

  if (error) {
    console.error('Error inserting photo:', error);
    return null;
  }
  return data;
};

export const deletePhoto = async (id: string, imageUrl: string | null): Promise<boolean> => {
  // Delete from storage if there's a file
  if (imageUrl) {
    const path = imageUrl.split('/storage/v1/object/public/photos/')[1];
    if (path) {
      await supabase.storage.from('photos').remove([decodeURIComponent(path)]);
    }
  }

  const { error } = await supabase.from('photos').delete().eq('id', id);
  if (error) {
    console.error('Error deleting photo:', error);
    return false;
  }
  return true;
};

export const isVideoFile = (url: string | null): boolean => {
  if (!url) return false;
  const videoExts = ['.mp4', '.webm', '.ogg', '.mov', '.avi', '.mkv'];
  const lower = url.toLowerCase();
  return videoExts.some(ext => lower.includes(ext));
};
