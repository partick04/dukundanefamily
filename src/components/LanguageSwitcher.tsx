import { useI18n } from '@/i18n/I18nContext';

const LanguageSwitcher = () => {
  const { language, setLanguage } = useI18n();

  return (
    <div className="flex items-center gap-1 rounded-full bg-muted p-1">
      <button
        onClick={() => setLanguage('en')}
        className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
          language === 'en'
            ? 'gradient-primary text-primary-foreground shadow-soft'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        EN
      </button>
      <button
        onClick={() => setLanguage('rw')}
        className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
          language === 'rw'
            ? 'gradient-primary text-primary-foreground shadow-soft'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        RW
      </button>
    </div>
  );
};

export default LanguageSwitcher;
