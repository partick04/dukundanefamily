import { Globe, Bell, Lock, User, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/components/AppLayout';
import LanguageSwitcher from '@/components/LanguageSwitcher';

const SettingsPage = () => {
  const { t } = useI18n();

  const sections = [
    {
      title: t('settings.account'),
      icon: User,
      items: [
        { label: 'Full Name', value: 'John Doe' },
        { label: 'Email', value: 'john@family.com' },
        { label: 'Password', value: '••••••••' },
      ]
    },
    {
      title: t('settings.notifications'),
      icon: Bell,
      items: [
        { label: 'Photo uploads', toggle: true, enabled: true },
        { label: 'Comments', toggle: true, enabled: true },
        { label: 'Messages', toggle: true, enabled: true },
        { label: 'New members', toggle: true, enabled: false },
      ]
    },
    {
      title: t('settings.privacy'),
      icon: Lock,
      items: [
        { label: 'Profile visibility', value: 'Family only' },
        { label: 'Photo downloads', value: 'Allowed' },
      ]
    },
  ];

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-3xl font-display font-bold text-foreground">{t('settings.title')}</h1>

        {/* Language */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl p-6 border border-border shadow-card"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-accent flex items-center justify-center">
                <Globe className="w-5 h-5 text-accent-foreground" />
              </div>
              <div>
                <p className="font-display font-bold text-foreground">{t('settings.language')}</p>
                <p className="text-sm text-muted-foreground">English | Kinyarwanda</p>
              </div>
            </div>
            <LanguageSwitcher />
          </div>
        </motion.div>

        {/* Settings Sections */}
        {sections.map((section, si) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: si * 0.1 }}
            className="bg-card rounded-2xl border border-border shadow-card overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-border flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-secondary flex items-center justify-center">
                <section.icon className="w-5 h-5 text-primary-foreground" />
              </div>
              <h2 className="font-display font-bold text-foreground">{section.title}</h2>
            </div>
            <div className="divide-y divide-border">
              {section.items.map((item, i) => (
                <div key={i} className="px-6 py-4 flex items-center justify-between hover:bg-muted/50 transition-colors cursor-pointer">
                  <span className="text-sm text-foreground">{item.label}</span>
                  {'toggle' in item ? (
                    <div className={`w-11 h-6 rounded-full p-0.5 transition-colors ${item.enabled ? 'gradient-primary' : 'bg-muted'}`}>
                      <div className={`w-5 h-5 rounded-full bg-card shadow-sm transition-transform ${item.enabled ? 'translate-x-5' : ''}`} />
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>{item.value}</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </AppLayout>
  );
};

export default SettingsPage;
