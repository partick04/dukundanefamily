import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Search, Upload, Heart, MessageCircle, Download, MapPin, Calendar, X, Plus, ArrowLeft, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/components/AppLayout';
import PhotoDetailModal from '@/components/PhotoDetailModal';
import { CloudPhoto, fetchAllPhotos, uploadMediaFile, insertPhoto, deletePhoto as cloudDeletePhoto, isVideoFile } from '@/lib/cloudPhotoStore';
import { randomGradient } from '@/lib/photoStore';

// Family name is now fetched from cloud DB

const FamilyGalleryPage = () => {
  const { familyId } = useParams<{ familyId: string }>();
  const { t } = useI18n();
  const [searchTerm, setSearchTerm] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<CloudPhoto | null>(null);
  const [photos, setPhotos] = useState<CloudPhoto[]>([]);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadName, setUploadName] = useState('');
  const [uploadLocation, setUploadLocation] = useState('');
  const [uploadDate, setUploadDate] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [familyName, setFamilyName] = useState('Dukundane Family');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadFamilyName = async () => {
    if (!familyId) return;
    const { data } = await supabase.from('families').select('name').eq('id', familyId).single();
    if (data) setFamilyName((data as any).name);
  };

  const loadPhotos = async () => {
    const allPhotos = await fetchAllPhotos();
    const familyPhotos = allPhotos.filter(p => p.family_id === (familyId || ''));
    setPhotos(familyPhotos);
    setLoading(false);
  };

  useEffect(() => {
    loadFamilyName();
    loadPhotos();

    const channel = supabase
      .channel('family-photos-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'photos' }, () => {
        loadPhotos();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [familyId]);

  const filteredPhotos = photos.filter(p =>
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleFileSelect = async (file: File) => {
    setUploadFile(file);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => setUploadPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setUploadPreview(null);
    }
  };

  const handleUpload = async () => {
    if (!uploadFile || !uploadTitle.trim()) return;
    setUploading(true);
    try {
      const imageUrl = await uploadMediaFile(uploadFile);
      const dateStr = uploadDate
        ? new Date(uploadDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        : new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

      await insertPhoto({
        title: uploadTitle.trim(),
        location: uploadLocation.trim() || 'Unknown',
        date: dateStr,
        likes: 0,
        comments: 0,
        color: randomGradient(),
        uploaded_by: uploadName.trim() || 'Anonymous',
        family_id: familyId || '1',
        family_name: familyName,
        image_url: imageUrl,
      });

      resetUploadForm();
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (photo: CloudPhoto) => {
    await cloudDeletePhoto(photo.id, photo.image_url);
  };

  const resetUploadForm = () => {
    setShowUpload(false);
    setUploadFile(null);
    setUploadPreview(null);
    setUploadTitle('');
    setUploadName('');
    setUploadLocation('');
    setUploadDate('');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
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

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/family" className="p-2 rounded-xl hover:bg-muted transition-colors">
              <ArrowLeft className="w-5 h-5 text-muted-foreground" />
            </Link>
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground">{familyName}</h1>
              <p className="text-muted-foreground mt-1">{filteredPhotos.length} photos · All members can view & upload</p>
            </div>
          </div>
          <button
            onClick={() => setShowUpload(true)}
            className="gradient-primary text-primary-foreground px-6 py-3 rounded-xl font-bold shadow-soft hover:opacity-90 transition-all flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            {t('gallery.upload')}
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t('gallery.search')}
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
          />
        </div>

        {/* Photo Grid */}
        {loading ? (
          <div className="text-center py-20 text-muted-foreground">Loading...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredPhotos.map((photo, i) => (
              <motion.div
                key={photo.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="group cursor-pointer bg-card rounded-2xl overflow-hidden border border-border shadow-card hover:shadow-elevated transition-all relative"
              >
                <div
                  onClick={() => setSelectedPhoto(photo)}
                  className={`aspect-square relative overflow-hidden ${!photo.image_url ? `bg-gradient-to-br ${photo.color}` : ''}`}
                >
                  {photo.image_url ? (
                    isVideoFile(photo.image_url) ? (
                      <video src={photo.image_url} className="w-full h-full object-cover" muted />
                    ) : (
                      <img src={photo.image_url} alt={photo.title} className="w-full h-full object-cover" />
                    )
                  ) : (
                    <div className={`w-full h-full bg-gradient-to-br ${photo.color}`} />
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
                {/* Delete button */}
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(photo); }}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-card/80 backdrop-blur-sm text-destructive opacity-0 group-hover:opacity-100 transition-all hover:bg-destructive hover:text-destructive-foreground z-10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <div className="p-4" onClick={() => setSelectedPhoto(photo)}>
                  <h3 className="font-display font-bold text-foreground text-sm">{photo.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">by {photo.uploaded_by}</p>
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
            <p className="text-muted-foreground text-lg">No photos yet. Be the first to upload!</p>
          </div>
        )}

        {/* Upload Modal */}
        <AnimatePresence>
          {showUpload && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={resetUploadForm}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-card rounded-2xl p-8 w-full max-w-lg shadow-elevated border border-border"
                onClick={e => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-display font-bold text-foreground">Upload to {familyName}</h2>
                  <button onClick={resetUploadForm} className="p-2 rounded-xl hover:bg-muted transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  className="border-2 border-dashed border-border rounded-2xl p-6 text-center hover:border-primary transition-colors cursor-pointer overflow-hidden"
                >
                  {uploadPreview ? (
                    <img src={uploadPreview} alt="Preview" className="w-full h-48 object-cover rounded-xl" />
                  ) : uploadFile ? (
                    <div className="py-8">
                      <Upload className="w-12 h-12 text-primary mx-auto mb-4" />
                      <p className="text-foreground font-medium">{uploadFile.name}</p>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-foreground font-medium">Drop files here or click to browse</p>
                      <p className="text-sm text-muted-foreground mt-2">Photos, videos, documents</p>
                    </>
                  )}
                </div>

                <div className="space-y-4 mt-6">
                  <input
                    value={uploadTitle}
                    onChange={e => setUploadTitle(e.target.value)}
                    placeholder="Photo title *"
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  />
                  <input
                    value={uploadName}
                    onChange={e => setUploadName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      value={uploadLocation}
                      onChange={e => setUploadLocation(e.target.value)}
                      placeholder="Location"
                      className="px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                    />
                    <input
                      type="date"
                      value={uploadDate}
                      onChange={e => setUploadDate(e.target.value)}
                      className="px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                    />
                  </div>
                </div>

                <button
                  onClick={handleUpload}
                  disabled={!uploadFile || !uploadTitle.trim() || uploading}
                  className="w-full gradient-primary text-primary-foreground py-3.5 rounded-xl font-bold mt-6 shadow-soft hover:opacity-90 transition-all disabled:opacity-40"
                >
                  {uploading ? 'Uploading...' : t('gallery.upload')}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Photo Detail Modal */}
        {selectedPhoto && (
          <PhotoDetailModal photo={toModalPhoto(selectedPhoto)} onClose={() => setSelectedPhoto(null)} />
        )}
      </div>
    </AppLayout>
  );
};

export default FamilyGalleryPage;
