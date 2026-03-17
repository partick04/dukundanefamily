import { useState } from 'react';
import { Heart, MessageCircle, Download, MapPin, Calendar, X, Send, Share2, Maximize2, Minimize2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useI18n } from '@/i18n/I18nContext';
import { StoredPhoto } from '@/lib/photoStore';

interface Comment {
  id: number;
  author: string;
  text: string;
  time: string;
}

const reactionEmojis = [
  { key: 'heart', icon: '❤️', label: 'Love' },
  { key: 'thumbsUp', icon: '👍', label: 'Like' },
  { key: 'laugh', icon: '😂', label: 'Haha' },
] as const;

type ReactionKey = typeof reactionEmojis[number]['key'];

interface Props {
  photo: StoredPhoto | null;
  onClose: () => void;
  onDelete?: () => void;
}

const isVideo = (url?: string) => {
  if (!url) return false;
  return ['.mp4', '.webm', '.ogg', '.mov', '.avi', '.mkv'].some(ext => url.toLowerCase().includes(ext));
};

const PhotoDetailModal = ({ photo, onClose, onDelete }: Props) => {
  const { t } = useI18n();
  const [reactions, setReactions] = useState<Record<string, Record<ReactionKey, number>>>({});
  const [activeReactions, setActiveReactions] = useState<Record<string, Set<ReactionKey>>>({});
  const [comments, setComments] = useState<Record<string, Comment[]>>({});
  const [newComment, setNewComment] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  if (!photo) return null;

  const photoReactions = reactions[photo.id] || { heart: 0, thumbsUp: 0, laugh: 0 };
  const photoActiveReactions = activeReactions[photo.id] || new Set<ReactionKey>();
  const photoComments = comments[photo.id] || [];

  const toggleReaction = (key: ReactionKey) => {
    const isActive = photoActiveReactions.has(key);
    const newActive = new Set(photoActiveReactions);
    if (isActive) {
      newActive.delete(key);
    } else {
      newActive.add(key);
    }
    setActiveReactions(prev => ({ ...prev, [photo.id]: newActive }));
    setReactions(prev => ({
      ...prev,
      [photo.id]: {
        ...photoReactions,
        [key]: photoReactions[key] + (isActive ? -1 : 1),
      },
    }));
  };

  const addComment = () => {
    if (!newComment.trim()) return;
    const comment: Comment = {
      id: Date.now(),
      author: 'You',
      text: newComment.trim(),
      time: 'Just now',
    };
    setComments(prev => ({
      ...prev,
      [photo.id]: [...(prev[photo.id] || []), comment],
    }));
    setNewComment('');
  };

  const totalComments = photo.comments + photoComments.length;

  const getFileExtension = (url?: string) => {
    if (!url) return 'file';
    const match = url.match(/\.([a-zA-Z0-9]+)(\?|$)/);
    return match ? match[1] : 'file';
  };

  const handleDownload = async () => {
    if (photo.imageData) {
      try {
        const response = await fetch(photo.imageData);
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = `${photo.title}.${getFileExtension(photo.imageData)}`;
        link.click();
        URL.revokeObjectURL(blobUrl);
      } catch {
        // Fallback to direct link
        const link = document.createElement('a');
        link.href = photo.imageData;
        link.download = `${photo.title}.${getFileExtension(photo.imageData)}`;
        link.target = '_blank';
        link.click();
      }
    }
  };

  return (
    <AnimatePresence>
      {/* Fullscreen overlay */}
      {fullscreen && photo.imageData && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black z-[60] flex items-center justify-center"
          onClick={() => setFullscreen(false)}
        >
          {isVideo(photo.imageData) ? (
            <video src={photo.imageData} controls autoPlay className="max-w-full max-h-full" onClick={e => e.stopPropagation()} />
          ) : (
            <img src={photo.imageData} alt={photo.title} className="max-w-full max-h-full object-contain" />
          )}
          <button
            onClick={() => setFullscreen(false)}
            className="absolute top-4 right-4 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
          >
            <Minimize2 className="w-6 h-6" />
          </button>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-card rounded-2xl w-full max-w-4xl shadow-elevated border border-border overflow-hidden max-h-[95vh] flex flex-col"
          onClick={e => e.stopPropagation()}
        >
          {/* Image with fullscreen button */}
          <div className="relative shrink-0">
            {photo.imageData && isVideo(photo.imageData) ? (
              <video src={photo.imageData} controls className="w-full max-h-[60vh] bg-black/5" />
            ) : photo.imageData ? (
              <img src={photo.imageData} alt={photo.title} className="w-full max-h-[60vh] object-contain bg-black/5" />
            ) : (
              <div className={`aspect-video bg-gradient-to-br ${photo.color}`} />
            )}
            {photo.imageData && (
              <button
                onClick={() => setFullscreen(true)}
                className="absolute top-3 right-3 p-2 rounded-xl bg-black/50 hover:bg-black/70 text-white transition-all backdrop-blur-sm"
                title="View fullscreen"
              >
                <Maximize2 className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-display font-bold text-foreground">{photo.title}</h2>
                {photo.familyName && <p className="text-sm text-primary font-medium">{photo.familyName}</p>}
                <p className="text-sm text-muted-foreground mt-0.5">Uploaded by {photo.uploadedBy}</p>
              </div>
              <button onClick={onClose} className="p-2 rounded-xl hover:bg-muted transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Meta */}
            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{photo.location}</span>
              <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />{photo.date}</span>
            </div>

            {/* Reactions */}
            <div className="flex flex-wrap items-center gap-2 mt-5">
              {reactionEmojis.map(({ key, icon }) => {
                const isActive = photoActiveReactions.has(key);
                const count = (key === 'heart' ? photo.likes : 0) + (photoReactions[key] || 0);
                return (
                  <motion.button
                    key={key}
                    whileTap={{ scale: 1.3 }}
                    onClick={() => toggleReaction(key)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-primary/15 text-primary ring-1 ring-primary/30'
                        : 'bg-muted text-foreground hover:bg-muted/80'
                    }`}
                  >
                    <span className="text-base">{icon}</span>
                    {count > 0 && <span>{count}</span>}
                  </motion.button>
                );
              })}

              <div className="h-6 w-px bg-border mx-1" />

              <button
                onClick={() => setShowComments(!showComments)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  showComments ? 'bg-primary/15 text-primary ring-1 ring-primary/30' : 'bg-muted text-foreground hover:bg-muted/80'
                }`}
              >
                <MessageCircle className="w-4 h-4" />
                {totalComments > 0 && <span>{totalComments}</span>}
              </button>

              <div className="flex items-center gap-2 ml-auto">
                {/* Social Share Buttons */}
                <button
                  onClick={() => {
                    const text = `Check out "${photo.title}" from ${photo.familyName}!`;
                    const url = window.location.href;
                    window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`, '_blank');
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[hsl(142,70%,40%)] text-white text-sm font-medium hover:opacity-90 transition-all"
                  title="Share on WhatsApp"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492l4.625-1.476A11.929 11.929 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75c-2.115 0-4.09-.57-5.794-1.564l-.416-.248-2.742.876.878-2.686-.271-.43A9.711 9.711 0 012.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75z"/></svg>
                </button>
                <button
                  onClick={() => {
                    const text = `Check out "${photo.title}" from ${photo.familyName}!`;
                    const url = window.location.href;
                    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`, '_blank', 'width=600,height=400');
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[hsl(220,46%,48%)] text-white text-sm font-medium hover:opacity-90 transition-all"
                  title="Share on Facebook"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                </button>
                <button
                  onClick={() => {
                    const text = `Check out "${photo.title}" from ${photo.familyName}!`;
                    const url = window.location.href;
                    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank', 'width=600,height=400');
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-foreground text-background text-sm font-medium hover:opacity-90 transition-all"
                  title="Share on X"
                >
                  <Share2 className="w-4 h-4" />
                </button>

                <div className="h-6 w-px bg-border" />

                <button
                  onClick={handleDownload}
                  disabled={!photo.imageData}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-muted text-foreground text-sm font-medium hover:bg-muted/80 transition-all disabled:opacity-40"
                >
                  <Download className="w-4 h-4" /> {t('gallery.download')}
                </button>

                {onDelete && (
                  <button
                    onClick={() => { onDelete(); onClose(); }}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-destructive text-destructive-foreground text-sm font-medium hover:bg-destructive/90 transition-all"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                )}
              </div>
            </div>

            {/* Comments Section */}
            <AnimatePresence>
              {showComments && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-5 border-t border-border pt-4 space-y-3">
                    {photo.comments > 0 && photoComments.length === 0 && (
                      <p className="text-xs text-muted-foreground italic">
                        {photo.comments} earlier comment{photo.comments > 1 ? 's' : ''}
                      </p>
                    )}

                    {photoComments.map(c => (
                      <motion.div
                        key={c.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex gap-3"
                      >
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                          {c.author[0]}
                        </div>
                        <div className="flex-1 bg-muted rounded-xl px-4 py-2.5">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-foreground">{c.author}</span>
                            <span className="text-xs text-muted-foreground">{c.time}</span>
                          </div>
                          <p className="text-sm text-foreground mt-0.5">{c.text}</p>
                        </div>
                      </motion.div>
                    ))}

                    <div className="flex gap-2 mt-2">
                      <input
                        value={newComment}
                        onChange={e => setNewComment(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && addComment()}
                        placeholder="Write a comment..."
                        className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                      />
                      <button
                        onClick={addComment}
                        disabled={!newComment.trim()}
                        className="px-4 py-2.5 rounded-xl gradient-primary text-primary-foreground font-medium disabled:opacity-40 transition-all"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PhotoDetailModal;
