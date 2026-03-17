import { useState, useEffect } from 'react';
import { Plus, Users, Image, MessageCircle, X, Eye, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useI18n } from '@/i18n/I18nContext';
import { Link } from 'react-router-dom';
import AppLayout from '@/components/AppLayout';
import { supabase } from '@/integrations/supabase/client';
import { fetchAllPhotos } from '@/lib/cloudPhotoStore';

interface Family {
  id: string;
  name: string;
  description: string;
  color: string;
  created_at: string;
}

const FamilyPage = () => {
  const { t } = useI18n();
  const [showCreate, setShowCreate] = useState(false);
  const [families, setFamilies] = useState<Family[]>([]);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [memberCounts, setMemberCounts] = useState<Record<string, number>>({});
  const [photoCounts, setPhotoCounts] = useState<Record<string, number>>({});

  const loadFamilies = async () => {
    const { data } = await supabase.from('families').select('*').order('created_at', { ascending: true });
    setFamilies((data as Family[]) || []);
    setLoading(false);
  };

  const loadCounts = async () => {
    // Member counts
    const { data: members } = await supabase.from('family_members').select('family_id');
    const mc: Record<string, number> = {};
    (members || []).forEach((m: any) => { mc[m.family_id] = (mc[m.family_id] || 0) + 1; });
    setMemberCounts(mc);

    // Photo counts
    const photos = await fetchAllPhotos();
    const pc: Record<string, number> = {};
    photos.forEach(p => { pc[p.family_id] = (pc[p.family_id] || 0) + 1; });
    setPhotoCounts(pc);
  };

  useEffect(() => {
    loadFamilies();
    loadCounts();

    const channel = supabase
      .channel('families-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'families' }, () => loadFamilies())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'family_members' }, () => loadCounts())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'photos' }, () => loadCounts())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    const colors = ['gradient-primary', 'gradient-secondary', 'gradient-accent'];
    await supabase.from('families').insert({
      name: newName.trim(),
      description: newDesc.trim() || `The ${newName.trim()} group`,
      color: colors[families.length % 3],
    });
    setNewName('');
    setNewDesc('');
    setShowCreate(false);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('families').delete().eq('id', id);
    setDeleteTarget(null);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">{t('family.members')}</h1>
            <p className="text-muted-foreground mt-1">Create a family and start uploading photos</p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="gradient-primary text-primary-foreground px-6 py-3 rounded-xl font-bold shadow-soft hover:opacity-90 transition-all flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            {t('family.create')}
          </button>
        </div>

        {loading ? (
          <div className="text-center py-20 text-muted-foreground">Loading...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {families.map((family, i) => (
              <motion.div
                key={family.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-card rounded-2xl border border-border shadow-card hover:shadow-elevated transition-all overflow-hidden group relative"
              >
                <div className={`h-24 ${family.color} relative`}>
                  <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/5 transition-all" />
                  <button
                    onClick={() => setDeleteTarget(family.id)}
                    className="absolute top-3 right-3 p-2 rounded-xl bg-card/80 backdrop-blur-sm text-destructive opacity-0 group-hover:opacity-100 transition-all hover:bg-destructive hover:text-destructive-foreground"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-6">
                  <Link to={`/family/${family.id}/members`} className="text-xl font-display font-bold text-foreground hover:text-primary transition-colors">
                    {family.name}
                  </Link>
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{family.description}</p>

                  <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><Users className="w-4 h-4" />{memberCounts[family.id] || 0}</span>
                    <span className="flex items-center gap-1"><Image className="w-4 h-4" />{photoCounts[family.id] || 0}</span>
                  </div>

                  <div className="flex items-center gap-2 mt-5">
                    <Link
                      to={`/family/${family.id}`}
                      className="flex-1 py-2.5 rounded-xl bg-muted text-foreground text-sm font-medium hover:bg-muted/80 transition-all flex items-center justify-center gap-2"
                    >
                      <Eye className="w-4 h-4" /> View Gallery
                    </Link>
                    <Link
                      to="/chat"
                      className="flex-1 py-2.5 rounded-xl bg-muted text-foreground text-sm font-medium hover:bg-muted/80 transition-all flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" /> Chat
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && families.length === 0 && (
          <div className="text-center py-20">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground text-lg">No families yet. Create one to get started!</p>
          </div>
        )}

        {/* Delete Confirmation */}
        <AnimatePresence>
          {deleteTarget && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setDeleteTarget(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-card rounded-2xl p-8 w-full max-w-sm shadow-elevated border border-border text-center"
                onClick={e => e.stopPropagation()}
              >
                <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                  <Trash2 className="w-7 h-7 text-destructive" />
                </div>
                <h2 className="text-xl font-display font-bold text-foreground mb-2">Remove Family?</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  This will remove <strong>{families.find(f => f.id === deleteTarget)?.name}</strong> and all its data. This can't be undone.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setDeleteTarget(null)}
                    className="flex-1 py-3 rounded-xl bg-muted text-foreground font-medium hover:bg-muted/80 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleDelete(deleteTarget)}
                    className="flex-1 py-3 rounded-xl bg-destructive text-destructive-foreground font-bold hover:opacity-90 transition-all"
                  >
                    Remove
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Create Family Modal */}
        <AnimatePresence>
          {showCreate && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowCreate(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-card rounded-2xl p-8 w-full max-w-lg shadow-elevated border border-border"
                onClick={e => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-display font-bold text-foreground">{t('family.create')}</h2>
                  <button onClick={() => setShowCreate(false)} className="p-2 rounded-xl hover:bg-muted"><X className="w-5 h-5" /></button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">{t('family.name')}</label>
                    <input
                      value={newName}
                      onChange={e => setNewName(e.target.value)}
                      placeholder="e.g., Doe Family"
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">{t('family.description')}</label>
                    <textarea
                      value={newDesc}
                      onChange={e => setNewDesc(e.target.value)}
                      rows={3}
                      placeholder="Tell us about your family..."
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none resize-none"
                    />
                  </div>
                </div>

                <button
                  onClick={handleCreate}
                  className="w-full gradient-primary text-primary-foreground py-3.5 rounded-xl font-bold mt-6 shadow-soft hover:opacity-90 transition-all"
                >
                  {t('family.create')}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
};

export default FamilyPage;
