import { Image, Users, Upload, Bell, MessageCircle, Eye, TrendingUp, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/components/AppLayout';

const DashboardPage = () => {
  const { t } = useI18n();

  const stats = [
    { label: t('dashboard.totalPhotos'), value: '248', icon: Image, color: 'gradient-primary' },
    { label: t('dashboard.familyMembers'), value: '12', icon: Users, color: 'gradient-secondary' },
    { label: t('dashboard.recentUploads'), value: '18', icon: Upload, color: 'gradient-accent' },
    { label: t('dashboard.notifications'), value: '5', icon: Bell, color: 'bg-info' },
  ];

  const quickActions = [
    { label: t('dashboard.uploadPhoto'), icon: Upload, path: '/gallery', color: 'gradient-primary' },
    { label: t('dashboard.openChat'), icon: MessageCircle, path: '/chat', color: 'gradient-secondary' },
    { label: t('dashboard.viewGallery'), icon: Eye, path: '/gallery', color: 'gradient-accent' },
  ];

  const recentPhotos = [
    { id: 1, title: 'Family Reunion 2026', date: 'Mar 5, 2026', likes: 12 },
    { id: 2, title: 'Birthday Celebration', date: 'Mar 3, 2026', likes: 8 },
    { id: 3, title: 'Weekend Hike', date: 'Mar 1, 2026', likes: 15 },
    { id: 4, title: 'Holiday Dinner', date: 'Feb 28, 2026', likes: 20 },
  ];

  const notifications = [
    { text: 'Sarah uploaded 5 new photos', time: '2 hours ago', type: 'upload' },
    { text: 'John commented on your photo', time: '4 hours ago', type: 'comment' },
    { text: 'New member joined: Marie', time: '1 day ago', type: 'member' },
    { text: 'David liked your photo', time: '2 days ago', type: 'like' },
  ];

  return (
    <AppLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">{t('dashboard.title')}</h1>
          <p className="text-muted-foreground mt-1">Welcome back! Here's what's happening in your family.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-card rounded-2xl p-6 border border-border shadow-card hover:shadow-elevated transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center`}>
                  <stat.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <TrendingUp className="w-4 h-4 text-success" />
              </div>
              <p className="text-3xl font-display font-bold text-foreground">{stat.value}</p>
              <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="bg-card rounded-2xl p-6 border border-border shadow-card">
            <h2 className="text-lg font-display font-bold text-foreground mb-4">{t('dashboard.quickActions')}</h2>
            <div className="space-y-3">
              {quickActions.map((action) => (
                <Link
                  key={action.label}
                  to={action.path}
                  className="flex items-center gap-4 p-4 rounded-xl bg-muted hover:shadow-soft transition-all group"
                >
                  <div className={`w-10 h-10 rounded-xl ${action.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <action.icon className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <span className="font-medium text-foreground">{action.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Uploads */}
          <div className="bg-card rounded-2xl p-6 border border-border shadow-card">
            <h2 className="text-lg font-display font-bold text-foreground mb-4">{t('dashboard.recentUploads')}</h2>
            <div className="space-y-3">
              {recentPhotos.map((photo) => (
                <div key={photo.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted transition-all">
                  <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
                    <Image className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{photo.title}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-2">
                      <Calendar className="w-3 h-3" /> {photo.date}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">❤️ {photo.likes}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-card rounded-2xl p-6 border border-border shadow-card">
            <h2 className="text-lg font-display font-bold text-foreground mb-4">{t('dashboard.notifications')}</h2>
            <div className="space-y-3">
              {notifications.map((notif, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl hover:bg-muted transition-all">
                  <div className="w-2 h-2 rounded-full gradient-primary mt-2 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-foreground">{notif.text}</p>
                    <p className="text-xs text-muted-foreground mt-1">{notif.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default DashboardPage;
