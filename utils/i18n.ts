'use client';
import i18next from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import your translation files
import en from '@/public/locales/en/common.json';
import fr from '@/public/locales/fr/common.json';
import ar from '@/public/locales/ar/common.json';

i18next
  .use(initReactI18next)
  .use(LanguageDetector)
  .init({
    resources: {
      en: { common: en },
      fr: { common: fr },
      ar: { common: ar }
    },
    fallbackLng: 'fr',
    lng: 'fr', // Force French as initial language
    defaultNS: 'common',
    detection: {
      order: ['cookie', 'localStorage', 'navigator'],
      caches: ['cookie', 'localStorage'],
    },
    interpolation: {
      escapeValue: false
    }
  });

// Add language direction handling
i18next.on('languageChanged', (lng) => {
  const direction = lng === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.dir = direction;
  document.documentElement.lang = lng;
});

export const createTranslation = () => {
  const { t, i18n } = useTranslation('common');
  return { t, i18n };
}; 