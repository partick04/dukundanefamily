import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'en' | 'rw';

interface Translations {
  [key: string]: { en: string; rw: string };
}

const translations: Translations = {
  // Navigation
  'nav.home': { en: 'Home', rw: 'Ahabanza' },
  'nav.dashboard': { en: 'Dashboard', rw: 'Ikibaho' },
  'nav.gallery': { en: 'Gallery', rw: 'Amafoto' },
  'nav.chat': { en: 'Chat', rw: 'Ibiganiro' },
  'nav.profile': { en: 'Profile', rw: 'Umwirondoro' },
  'nav.settings': { en: 'Settings', rw: 'Igenamiterere' },
  'nav.admin': { en: 'Admin', rw: 'Ubuyobozi' },
  'nav.logout': { en: 'Logout', rw: 'Gusohoka' },
  'nav.login': { en: 'Sign In', rw: 'Kwinjira' },
  'nav.register': { en: 'Sign Up', rw: 'Kwiyandikisha' },
  
  // Home
  'home.title': { en: 'Dukundane Family', rw: 'Umuryango Dukundane' },
  'home.subtitle': { en: 'Preserve your family memories together', rw: 'Bika inyandiko z\'umuryango wanyu hamwe' },
  'home.cta': { en: 'Get Started', rw: 'Tangira' },
  'home.learnMore': { en: 'Learn More', rw: 'Menya Byinshi' },
  'home.feature1.title': { en: 'Share Photos', rw: 'Sangira Amafoto' },
  'home.feature1.desc': { en: 'Upload and share precious family moments', rw: 'Shyiraho kandi usangire ibihe byiza by\'umuryango' },
  'home.feature2.title': { en: 'Stay Connected', rw: 'Gukomeza Kubana' },
  'home.feature2.desc': { en: 'Chat with family members in real-time', rw: 'Ganira n\'abagize umuryango mu gihe nyacyo' },
  'home.feature3.title': { en: 'Create Albums', rw: 'Kora Album' },
  'home.feature3.desc': { en: 'Organize memories into beautiful albums', rw: 'Tegura inyandiko mu ma album meza' },
  
  // Auth
  'auth.email': { en: 'Email', rw: 'Imeyili' },
  'auth.password': { en: 'Password', rw: 'Ijambo ry\'ibanga' },
  'auth.fullName': { en: 'Full Name', rw: 'Amazina yombi' },
  'auth.signIn': { en: 'Sign In', rw: 'Kwinjira' },
  'auth.signUp': { en: 'Sign Up', rw: 'Kwiyandikisha' },
  'auth.forgotPassword': { en: 'Forgot Password?', rw: 'Wibagiwe ijambo ry\'ibanga?' },
  'auth.noAccount': { en: "Don't have an account?", rw: 'Nta konti ufite?' },
  'auth.hasAccount': { en: 'Already have an account?', rw: 'Usanzwe ufite konti?' },
  'auth.welcomeBack': { en: 'Welcome Back!', rw: 'Murakaza neza!' },
  'auth.createAccount': { en: 'Create Account', rw: 'Fungura Konti' },
  
  // Dashboard
  'dashboard.title': { en: 'Dashboard', rw: 'Ikibaho' },
  'dashboard.totalPhotos': { en: 'Total Photos', rw: 'Amafoto Yose' },
  'dashboard.familyMembers': { en: 'Family Members', rw: 'Abagize Umuryango' },
  'dashboard.recentUploads': { en: 'Recent Uploads', rw: 'Amafoto Mashya' },
  'dashboard.notifications': { en: 'Notifications', rw: 'Amakuru' },
  'dashboard.quickActions': { en: 'Quick Actions', rw: 'Ibikorwa Byihuse' },
  'dashboard.uploadPhoto': { en: 'Upload Photo', rw: 'Shyiraho Ifoto' },
  'dashboard.openChat': { en: 'Open Chat', rw: 'Fungura Ibiganiro' },
  'dashboard.viewGallery': { en: 'View Gallery', rw: 'Reba Amafoto' },
  
  // Gallery
  'gallery.title': { en: 'Family Gallery', rw: 'Amafoto y\'Umuryango' },
  'gallery.upload': { en: 'Upload Photo', rw: 'Shyiraho Ifoto' },
  'gallery.search': { en: 'Search photos...', rw: 'Shakisha amafoto...' },
  'gallery.filter': { en: 'Filter', rw: 'Shungura' },
  'gallery.download': { en: 'Download', rw: 'Kuramo' },
  'gallery.comment': { en: 'Comment', rw: 'Igitekerezo' },
  'gallery.like': { en: 'Like', rw: 'Gukunda' },
  
  // Chat
  'chat.title': { en: 'Family Chat', rw: 'Ibiganiro by\'Umuryango' },
  'chat.typeMessage': { en: 'Type a message...', rw: 'Andika ubutumwa...' },
  'chat.send': { en: 'Send', rw: 'Ohereza' },
  'chat.online': { en: 'Online', rw: 'Kuri Interineti' },
  
  // Profile
  'profile.title': { en: 'My Profile', rw: 'Umwirondoro Wanjye' },
  'profile.editProfile': { en: 'Edit Profile', rw: 'Hindura Umwirondoro' },
  'profile.joinedFamilies': { en: 'Joined Families', rw: 'Imiryango Yinjirwemo' },
  'profile.uploadedPhotos': { en: 'Uploaded Photos', rw: 'Amafoto Yashyizweho' },
  'profile.activity': { en: 'Activity', rw: 'Ibikorwa' },
  
  // Settings
  'settings.title': { en: 'Settings', rw: 'Igenamiterere' },
  'settings.language': { en: 'Language', rw: 'Ururimi' },
  'settings.notifications': { en: 'Notifications', rw: 'Amakuru' },
  'settings.privacy': { en: 'Privacy', rw: 'Ibanga' },
  'settings.account': { en: 'Account', rw: 'Konti' },
  
  // Family
  'family.create': { en: 'Create Family', rw: 'Kora Umuryango' },
  'family.name': { en: 'Family Name', rw: 'Izina ry\'Umuryango' },
  'family.description': { en: 'Description', rw: 'Ibisobanuro' },
  'family.invite': { en: 'Invite Members', rw: 'Tumira Abanyamuryango' },
  'family.members': { en: 'Members', rw: 'Abanyamuryango' },
  
  // Common
  'common.save': { en: 'Save', rw: 'Bika' },
  'common.cancel': { en: 'Cancel', rw: 'Hagarika' },
  'common.delete': { en: 'Delete', rw: 'Siba' },
  'common.edit': { en: 'Edit', rw: 'Hindura' },
  'common.search': { en: 'Search', rw: 'Shakisha' },
  'common.loading': { en: 'Loading...', rw: 'Gutegereza...' },
};

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>('en');

  const t = (key: string): string => {
    return translations[key]?.[language] || key;
  };

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (!context) throw new Error('useI18n must be used within I18nProvider');
  return context;
};
