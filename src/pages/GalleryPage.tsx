import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Search, Filter, Heart, MessageCircle, Download, MapPin, Calendar, Upload, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/components/AppLayout';
import PhotoDetailModal from '@/components/PhotoDetailModal';
import { CloudPhoto, fetchAllPhotos, uploadMediaFile, insertPhoto, deletePhoto, isVideoFile } from '@/lib/cloudPhotoStore';
import { randomGradient } from '@/lib/photoStore';

const GalleryPage = () => {
  const { t } = useI18n();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState<CloudPhoto | null>(null);
  const [photos, setPhotos] = useState<CloudPhoto[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadPhotos = async () => {
    const data = await fetchAllPhotos();
    setPhotos(data);
    setLoading(false);
  };

  useEffect(() => {
    loadPhotos();

    const channel = supabase
      .channel('photos-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'photos' }, () => {
        loadPhotos();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const imageUrl = await uploadMediaFile(file);
        const now = new Date();
        await insertPhoto({
          title: file.name.replace(/\.[^/.]+$/, ''),
          location: 'Unknown',
          date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          likes: 0,
          comments: 0,
          color: randomGradient(),
          uploaded_by: 'Visitor',
          family_id: '1',
          family_name: 'Dukundane Family',
          image_url: imageUrl,
        });
      }
      await loadPhotos();
    } catch (err) {
      console.error('Upload failed', err);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const filteredPhotos = photos.filter(p =>
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.family_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (photo: CloudPhoto) => {
    if (!confirm(`Delete "${photo.title}"?`)) return;
    const success = await deletePhoto(photo.id, photo.image_url);
    if (success) {
      setPhotos(prev => prev.filter(p => p.id !== photo.id));
    }
  };

  // Map CloudPhoto to the shape PhotoDetailModal expects
  const toModalPhoto = (p: CloudPhoto) => ({
    id: p.id,
    title: p.title,
    location: p.location,
    date: p.date,
    likes: p.likes,
    comments: p.comments,
    color: p.color,
    uploadedBy: p.uploaded_by,
    familyId: p.family_id,
    familyName: p.family_name,
    imageData: p.image_url || undefined,
  });

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">{t('gallery.title')}</h1>
            <p className="text-muted-foreground mt-1">All photos from all families · Everyone can view & download</p>
          </div>
          <div>
            <input ref={fileInputRef} type="file" accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.gif,.webp,.svg,.heic,.heif,.bmp,.tiff" multiple className="hidden" onChange={handleMultiUpload} />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 px-5 py-3 rounded-xl gradient-primary text-primary-foreground font-medium shadow-soft hover:opacity-90 transition-all disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <span className="animate-spin w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full" />
                  Uploading...
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5" />
                  Upload
                </>
              )}
            </button>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by title, location, or family name..."
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
            />
          </div>
          <button className="flex items-center gap-2 px-5 py-3 rounded-xl border border-border bg-card text-foreground hover:bg-muted transition-all font-medium">
            <Filter className="w-4 h-4" />
            {t('gallery.filter')}
          </button>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="text-center py-20">
            <span className="animate-spin inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full mb-4" />
            <p className="text-muted-foreground">Loading photos...</p>
          </div>
        )}

        {/* Photo Grid */}
        {!loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredPhotos.map((photo, i) => (
              <motion.div
                key={photo.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setSelectedPhoto(photo)}
                className="group cursor-pointer bg-card rounded-2xl overflow-hidden border border-border shadow-card hover:shadow-elevated transition-all"
              >
                <div className="aspect-square relative overflow-hidden">
                  {photo.image_url && isVideoFile(photo.image_url) ? (
                    <video src={photo.image_url} className="w-full h-full object-cover" muted />
                  ) : photo.image_url ? (
                    <img src={photo.image_url} alt={photo.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className={`w-full h-full bg-gradient-to-br ${photo.color}`} />
                  )}
                  {isVideoFile(photo.image_url) && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-12 h-12 rounded-full bg-foreground/60 flex items-center justify-center">
                        <div className="w-0 h-0 border-l-[16px] border-l-background border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent ml-1" />
                      </div>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/10 transition-all flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 transition-all flex gap-2">
                      <div className="w-10 h-10 rounded-full bg-card/90 backdrop-blur-sm flex items-center justify-center">
                        <Heart className="w-5 h-5 text-primary" />
                      </div>
                      <div className="w-10 h-10 rounded-full bg-card/90 backdrop-blur-sm flex items-center justify-center">
                        <Download className="w-5 h-5 text-foreground" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-display font-bold text-foreground text-sm">{photo.title}</h3>
                  <p className="text-xs text-primary font-medium mt-1">{photo.family_name}</p>
                  <p className="text-xs text-muted-foreground">by {photo.uploaded_by}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{photo.location}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{photo.date}</span>
                  </div>
                  <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Heart className="w-3 h-3" />{photo.likes}</span>
                    <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" />{photo.comments}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && filteredPhotos.length === 0 && (
          <div className="text-center py-20">
            <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground text-lg">No photos found. Upload your first photo!</p>
          </div>
        )}

        {/* Photo Detail Modal */}
        {selectedPhoto && (
          <PhotoDetailModal
            photo={toModalPhoto(selectedPhoto)}
            onClose={() => setSelectedPhoto(null)}
            onDelete={() => handleDelete(selectedPhoto)}
          />
        )}
      </div>
    </AppLayout>
  );
};

export default GalleryPage;
