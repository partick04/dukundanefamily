import { Camera, Mail, Calendar, Image, Users, Edit, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/components/AppLayout';

const ProfilePage = () => {
  const { t } = useI18n();

  const activities = [
    { action: 'Uploaded "Family Reunion" photo', time: '2 hours ago' },
    { action: 'Joined "Doe Family" group', time: '1 day ago' },
    { action: 'Commented on "Birthday Party"', time: '2 days ago' },
    { action: 'Liked "Garden Picnic" photo', time: '3 days ago' },
    { action: 'Updated profile picture', time: '1 week ago' },
  ];

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl border border-border shadow-card overflow-hidden"
        >
          <div className="h-32 gradient-hero relative" />
          <div className="px-8 pb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-12">
              <div className="relative">
                <div className="w-24 h-24 rounded-2xl gradient-secondary flex items-center justify-center text-primary-foreground text-3xl font-display font-bold border-4 border-card shadow-elevated">
                  JD
                </div>
                <button className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full gradient-primary flex items-center justify-center shadow-soft">
                  <Camera className="w-4 h-4 text-primary-foreground" />
                </button>
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-display font-bold text-foreground">John Doe</h1>
                <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> john@family.com</span>
                  <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> Kigali, Rwanda</span>
                </div>
              </div>
              <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border text-foreground font-medium hover:bg-muted transition-all">
                <Edit className="w-4 h-4" />
                {t('profile.editProfile')}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: Image, label: t('profile.uploadedPhotos'), value: '48' },
            { icon: Users, label: t('profile.joinedFamilies'), value: '3' },
            { icon: Calendar, label: 'Member since', value: 'Jan 2025' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-card p-6 rounded-2xl border border-border shadow-card text-center"
            >
              <stat.icon className="w-6 h-6 text-primary mx-auto mb-2" />
              <p className="text-2xl font-display font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Activity */}
        <div className="bg-card rounded-2xl p-6 border border-border shadow-card">
          <h2 className="text-lg font-display font-bold text-foreground mb-4">{t('profile.activity')}</h2>
          <div className="space-y-4">
            {activities.map((item, i) => (
              <div key={i} className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted transition-all">
                <div className="w-2 h-2 rounded-full gradient-primary flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm text-foreground">{item.action}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default ProfilePage;
