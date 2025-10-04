import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import translationEN from '../../messages/en.json';
import translationFR from '../../messages/fr.json';
import translationRW from '../../messages/rw.json';
import translationSW from '../../messages/sw.json';
import translationES from '../../messages/es.json';
import translationDE from '../../messages/de.json';
import translationPT from '../../messages/pt.json';
import translationIT from '../../messages/it.json';
import translationJA from '../../messages/ja.json';
import translationZH from '../../messages/zh.json';

const resources = {
  en: {
    translation: translationEN
  },
  fr: {
    translation: translationFR
  },
  rw: {
    translation: translationRW
  },
  sw: {
    translation: translationSW
  },
  es: {
    translation: translationES
  },
  de: {
    translation: translationDE
  },
  pt: {
    translation: translationPT
  },
  it: {
    translation: translationIT
  },
  ja: {
    translation: translationJA
  },
  zh: {
    translation: translationZH
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    debug: false,
    interpolation: {
      escapeValue: false, 
    }
  });

export default i18n;
