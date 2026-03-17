import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, X, UserPlus, Camera, Trash2, Pencil } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/components/AppLayout';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import { uploadMediaFile } from '@/lib/cloudPhotoStore';

interface Member {
  id: string;
  family_id: string;
  name: string;
  role: string;
  initials: string;
  color: string;
  avatar_url: string | null;
  created_at: string;
}

const FamilyMembersPage = () => {
  const { familyId } = useParams<{ familyId: string }>();
  const { t } = useI18n();

  const [familyName, setFamilyName] = useState('Family');
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newAvatarFile, setNewAvatarFile] = useState<File | null>(null);
  const [newAvatarPreview, setNewAvatarPreview] = useState<string | undefined>(undefined);
  const addAvatarRef = useRef<HTMLInputElement>(null);

  const [editMember, setEditMember] = useState<Member | null>(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editAvatarFile, setEditAvatarFile] = useState<File | null>(null);
  const [editAvatarPreview, setEditAvatarPreview] = useState<string | undefined>(undefined);
  const editAvatarRef = useRef<HTMLInputElement>(null);

  const loadFamily = async () => {
    if (!familyId) return;
    const { data } = await supabase.from('families').select('name').eq('id', familyId).single();
    if (data) setFamilyName((data as any).name);
  };

  const loadMembers = async () => {
    if (!familyId) return;
    const { data } = await supabase.from('family_members').select('*').eq('family_id', familyId).order('created_at', { ascending: true });
    setMembers((data as Member[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    loadFamily();
    loadMembers();

    const channel = supabase
      .channel('family-members-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'family_members' }, () => loadMembers())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'families' }, () => loadFamily())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [familyId]);

  const handleAvatarSelect = (file: File, target: 'add' | 'edit') => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const preview = e.target?.result as string;
      if (target === 'add') { setNewAvatarFile(file); setNewAvatarPreview(preview); }
      else { setEditAvatarFile(file); setEditAvatarPreview(preview); }
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = async () => {
    if (!newName.trim() || !familyId) return;
    const initials = newName.trim().split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    const colors = ['gradient-primary', 'gradient-secondary', 'gradient-accent'];

    let avatarUrl: string | null = null;
    if (newAvatarFile) {
      avatarUrl = await uploadMediaFile(newAvatarFile);
    }

    await supabase.from('family_members').insert({
      family_id: familyId,
      name: newName.trim(),
      role: newRole.trim() || 'Member',
      initials,
      color: colors[members.length % 3],
      avatar_url: avatarUrl,
    });

    setNewName('');
    setNewRole('');
    setNewAvatarFile(null);
    setNewAvatarPreview(undefined);
    setShowAdd(false);
  };

  const openEdit = (member: Member) => {
    setEditMember(member);
    setEditName(member.name);
    setEditRole(member.role);
    setEditAvatarPreview(member.avatar_url || undefined);
    setEditAvatarFile(null);
  };

  const handleSaveEdit = async () => {
    if (!editMember || !editName.trim()) return;
    const initials = editName.trim().split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

    let avatarUrl = editMember.avatar_url;
    if (editAvatarFile) {
      avatarUrl = await uploadMediaFile(editAvatarFile);
    }

    await supabase.from('family_members').update({
      name: editName.trim(),
      role: editRole.trim() || 'Member',
      initials,
      avatar_url: avatarUrl,
    }).eq('id', editMember.id);

    setEditMember(null);
    setEditAvatarFile(null);
    setEditAvatarPreview(undefined);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('family_members').delete().eq('id', id);
  };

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
              <p className="text-muted-foreground mt-1">{members.length} members</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link
              to={`/family/${familyId}`}
              className="px-5 py-3 rounded-xl bg-muted text-foreground font-medium hover:bg-muted/80 transition-all flex items-center gap-2 text-sm"
            >
              <Camera className="w-4 h-4" /> View Gallery
            </Link>
            <button
              onClick={() => setShowAdd(true)}
              className="gradient-primary text-primary-foreground px-6 py-3 rounded-xl font-bold shadow-soft hover:opacity-90 transition-all flex items-center gap-2"
            >
              <UserPlus className="w-5 h-5" />
              Add Member
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 text-muted-foreground">Loading...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {members.map((member, i) => (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-card rounded-2xl border border-border shadow-card hover:shadow-elevated transition-all p-6 flex flex-col items-center text-center group relative"
              >
                <button
                  onClick={() => handleDelete(member.id)}
                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-muted text-destructive opacity-0 group-hover:opacity-100 transition-all hover:bg-destructive hover:text-destructive-foreground"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <Avatar className="w-20 h-20 mb-4">
                  {member.avatar_url && <AvatarImage src={member.avatar_url} alt={member.name} />}
                  <AvatarFallback className={`${member.color} text-primary-foreground text-xl font-bold w-full h-full`}>
                    {member.initials}
                  </AvatarFallback>
                </Avatar>
                <h3 className="text-lg font-display font-bold text-foreground">{member.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">{member.role}</p>
                <button
                  onClick={() => openEdit(member)}
                  className="mt-4 text-xs text-primary hover:underline opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1"
                >
                  <Pencil className="w-3 h-3" /> Edit Profile
                </button>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && members.length === 0 && (
          <div className="text-center py-20">
            <UserPlus className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground text-lg">No members yet. Add someone!</p>
          </div>
        )}

        {/* Add Member Modal */}
        <AnimatePresence>
          {showAdd && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => { setShowAdd(false); setNewAvatarPreview(undefined); setNewAvatarFile(null); }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-card rounded-2xl p-8 w-full max-w-md shadow-elevated border border-border"
                onClick={e => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-display font-bold text-foreground">Add Member</h2>
                  <button onClick={() => { setShowAdd(false); setNewAvatarPreview(undefined); setNewAvatarFile(null); }} className="p-2 rounded-xl hover:bg-muted">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <input ref={addAvatarRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleAvatarSelect(e.target.files[0], 'add')} />
                <div className="flex justify-center mb-6">
                  <div onClick={() => addAvatarRef.current?.click()} className="w-24 h-24 rounded-full border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:border-primary transition-colors overflow-hidden">
                    {newAvatarPreview ? (
                      <img src={newAvatarPreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-8 h-8 text-muted-foreground" />
                    )}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground text-center mb-6">Tap to add profile photo</p>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Full Name</label>
                    <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g., Jane Doe" className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Role / Relationship</label>
                    <input value={newRole} onChange={e => setNewRole(e.target.value)} placeholder="e.g., Sister, Cousin, Uncle" className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
                  </div>
                </div>

                <button onClick={handleAdd} disabled={!newName.trim()} className="w-full gradient-primary text-primary-foreground py-3.5 rounded-xl font-bold mt-6 shadow-soft hover:opacity-90 transition-all disabled:opacity-40">
                  Add Member
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Edit Member Modal */}
        <AnimatePresence>
          {editMember && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-foreground/30 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setEditMember(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-card rounded-2xl p-8 w-full max-w-md shadow-elevated border border-border"
                onClick={e => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-display font-bold text-foreground">Edit Profile</h2>
                  <button onClick={() => setEditMember(null)} className="p-2 rounded-xl hover:bg-muted"><X className="w-5 h-5" /></button>
                </div>

                <input ref={editAvatarRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleAvatarSelect(e.target.files[0], 'edit')} />
                <div className="flex justify-center mb-6">
                  <div onClick={() => editAvatarRef.current?.click()} className="w-24 h-24 rounded-full border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:border-primary transition-colors overflow-hidden relative group/avatar">
                    {editAvatarPreview ? (
                      <>
                        <img src={editAvatarPreview} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-foreground/40 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity">
                          <Camera className="w-6 h-6 text-primary-foreground" />
                        </div>
                      </>
                    ) : (
                      <div className={`w-full h-full ${editMember.color} flex items-center justify-center relative`}>
                        <span className="text-primary-foreground text-xl font-bold">{editMember.initials}</span>
                        <div className="absolute inset-0 bg-foreground/40 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity rounded-full">
                          <Camera className="w-6 h-6 text-primary-foreground" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground text-center mb-6">Tap to change profile photo</p>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Full Name</label>
                    <input value={editName} onChange={e => setEditName(e.target.value)} placeholder="e.g., Jane Doe" className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">Role / Relationship</label>
                    <input value={editRole} onChange={e => setEditRole(e.target.value)} placeholder="e.g., Sister, Cousin, Uncle" className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none" />
                  </div>
                </div>

                <button onClick={handleSaveEdit} disabled={!editName.trim()} className="w-full gradient-primary text-primary-foreground py-3.5 rounded-xl font-bold mt-6 shadow-soft hover:opacity-90 transition-all disabled:opacity-40">
                  Save Changes
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
};

export default FamilyMembersPage;
