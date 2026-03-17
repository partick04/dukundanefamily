import { Link } from 'react-router-dom';
import { Heart, Image, Users, ArrowRight, Sparkles, FolderOpen, Video, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useI18n } from '@/i18n/I18nContext';
import LanguageSwitcher from '@/components/LanguageSwitcher';

const HomePage = () => {
  const { t } = useI18n();

  const features = [
    { icon: Image, title: t('home.feature1.title'), desc: t('home.feature1.desc'), color: 'gradient-primary', link: '/gallery' },
    { icon: Video, title: 'Share Videos', desc: 'Upload and share family videos in any format', color: 'bg-accent', link: '/gallery' },
    { icon: FolderOpen, title: t('home.feature3.title'), desc: t('home.feature3.desc'), color: 'gradient-accent', link: '/albums' },
    { icon: MessageCircle, title: 'Family Chat', desc: 'Chat with your family members in real time', color: 'gradient-secondary', link: '/chat' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-soft">
              <Heart className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-display font-bold text-foreground">Dukundane Family</span>
          </Link>
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <Link to="/dashboard" className="gradient-primary text-primary-foreground px-5 py-2.5 rounded-xl text-sm font-semibold shadow-soft hover:opacity-90 transition-opacity">
              {t('nav.dashboard')}
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 gradient-warm opacity-50" />
        <div className="absolute top-20 right-10 w-72 h-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-10 left-10 w-96 h-96 rounded-full bg-accent/10 blur-3xl" />
        
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.8 }}
            className="text-center max-w-3xl mx-auto"
          >
            <motion.div 
              initial={{ scale: 0 }} 
              animate={{ scale: 1 }} 
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="inline-flex items-center gap-2 gradient-accent text-accent-foreground px-4 py-2 rounded-full text-sm font-semibold mb-8"
            >
              <Sparkles className="w-4 h-4" />
              Your family, connected
            </motion.div>
            
            <h1 className="text-5xl md:text-7xl font-display font-bold mb-6 leading-tight">
              <span className="text-gradient">{t('home.title')}</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-10 leading-relaxed">
              {t('home.subtitle')}
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/family" className="gradient-primary text-primary-foreground px-8 py-4 rounded-2xl text-lg font-bold shadow-soft hover:opacity-90 transition-all flex items-center gap-2 animate-pulse-glow">
                {t('home.cta')}
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/gallery" className="bg-card text-foreground px-8 py-4 rounded-2xl text-lg font-bold border border-border hover:shadow-elevated transition-all">
                {t('gallery.title')}
              </Link>
            </div>
          </motion.div>

          {/* Floating cards */}
          <motion.div 
            initial={{ opacity: 0, y: 60 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.5, duration: 0.8 }}
            className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto"
          >
            {features.map((feature, i) => (
              <Link key={feature.title} to={feature.link}>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + i * 0.15 }}
                  className="bg-card p-8 rounded-2xl shadow-card hover:shadow-elevated transition-all border border-border group cursor-pointer"
                >
                  <div className={`w-14 h-14 rounded-2xl ${feature.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                    <feature.icon className="w-7 h-7 text-primary-foreground" />
                  </div>
                  <h3 className="text-lg font-display font-bold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
                </motion.div>
              </Link>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-6">
        <div className="max-w-7xl mx-auto text-center text-sm text-muted-foreground">
          © 2026 Dukundane Family. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
