import { useState, useEffect, useMemo, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Search, Calendar, Image, MapPin, Heart, Upload, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/components/AppLayout';
import PhotoDetailModal from '@/components/PhotoDetailModal';
import { CloudPhoto, fetchAllPhotos, uploadMediaFile, insertPhoto, isVideoFile } from '@/lib/cloudPhotoStore';
import { randomGradient } from '@/lib/photoStore';

const parsePhotoDate = (dateStr: string): Date => {
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? new Date() : d;
};

const getMonthYearKey = (dateStr: string): string => {
  const d = parsePhotoDate(dateStr);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const formatMonthYear = (key: string): string => {
  const [year, month] = key.split('-');
  const d = new Date(parseInt(year), parseInt(month) - 1);
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

// Adapt CloudPhoto to the shape PhotoDetailModal expects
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

const AlbumsPage = () => {
  const { t } = useI18n();
  const [photos, setPhotos] = useState<CloudPhoto[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<CloudPhoto | null>(null);
  const [expandedAlbum, setExpandedAlbum] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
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
      .channel('albums-realtime')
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
          uploaded_by: 'Anonymous',
          family_id: '1',
          family_name: 'Dukundane Family',
          image_url: imageUrl,
        });
      }
    } catch (err) {
      console.error('Upload failed', err);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const albums = useMemo(() => {
    const grouped: Record<string, CloudPhoto[]> = {};
    photos.forEach(photo => {
      const key = getMonthYearKey(photo.date);
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(photo);
    });
    return Object.entries(grouped)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([key, photos]) => ({
        key,
        label: formatMonthYear(key),
        photos,
        coverPhoto: photos[0],
        totalLikes: photos.reduce((sum, p) => sum + p.likes, 0),
      }));
  }, [photos]);

  const filteredAlbums = albums.filter(a =>
    a.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.photos.some(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Albums</h1>
            <p className="text-muted-foreground mt-1">Photos auto-organized by month</p>
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
              multiple
              className="hidden"
              onChange={handleMultiUpload}
            />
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
                  Upload Photos
                </>
              )}
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search albums..."
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
          />
        </div>

        {loading ? (
          <div className="text-center py-20 text-muted-foreground">Loading...</div>
        ) : !expandedAlbum ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAlbums.map((album, i) => (
              <motion.div
                key={album.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setExpandedAlbum(album.key)}
                className="group cursor-pointer bg-card rounded-2xl overflow-hidden border border-border shadow-card hover:shadow-elevated transition-all"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  {album.coverPhoto.image_url ? (
                    isVideoFile(album.coverPhoto.image_url) ? (
                      <video src={album.coverPhoto.image_url} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" muted />
                    ) : (
                      <img src={album.coverPhoto.image_url} alt={album.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    )
                  ) : (
                    <div className={`w-full h-full bg-gradient-to-br ${album.coverPhoto.color}`} />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <div className="flex items-center gap-2 text-white/80 text-sm mb-1">
                      <Calendar className="w-4 h-4" />
                      <span>{album.label}</span>
                    </div>
                    <div className="flex items-center gap-3 text-white/70 text-xs">
                      <span className="flex items-center gap-1"><Image className="w-3 h-3" />{album.photos.length} photos</span>
                      <span className="flex items-center gap-1"><Heart className="w-3 h-3" />{album.totalLikes}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          /* Expanded Album View */
          <div>
            <button
              onClick={() => setExpandedAlbum(null)}
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground mb-4 transition-colors"
            >
              ← Back to albums
            </button>
            <h2 className="text-2xl font-display font-bold text-foreground mb-4">
              {albums.find(a => a.key === expandedAlbum)?.label}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {albums.find(a => a.key === expandedAlbum)?.photos.map((photo, i) => (
                <motion.div
                  key={photo.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setSelectedPhoto(photo)}
                  className="group cursor-pointer bg-card rounded-2xl overflow-hidden border border-border shadow-card hover:shadow-elevated transition-all"
                >
                  <div className="aspect-square relative overflow-hidden">
                    {photo.image_url ? (
                      isVideoFile(photo.image_url) ? (
                        <video src={photo.image_url} className="w-full h-full object-cover" muted />
                      ) : (
                        <img src={photo.image_url} alt={photo.title} className="w-full h-full object-cover" />
                      )
                    ) : (
                      <div className={`w-full h-full bg-gradient-to-br ${photo.color}`} />
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="font-display font-bold text-foreground text-sm">{photo.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1">by {photo.uploaded_by}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{photo.location}</span>
                      <span className="flex items-center gap-1"><Heart className="w-3 h-3" />{photo.likes}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {!loading && filteredAlbums.length === 0 && (
          <div className="text-center py-20">
            <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground text-lg">No albums found.</p>
          </div>
        )}

        {selectedPhoto && (
          <PhotoDetailModal photo={toModalPhoto(selectedPhoto)} onClose={() => setSelectedPhoto(null)} />
        )}
      </div>
    </AppLayout>
  );
};

export default AlbumsPage;
