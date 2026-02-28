/**
 * i18n Hook — Trilingual: Arabic / Hebrew / English
 */

import { useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { translations, Lang, TranslationKey } from '../i18n/translations';

let currentLang: Lang = 'ar';

export function useI18n() {
  const [lang, setLangState] = useState<Lang>(currentLang);

  const t = useCallback((key: TranslationKey): string => {
    return translations[lang]?.[key] || translations.ar[key] || key;
  }, [lang]);

  const setLang = useCallback(async (newLang: Lang) => {
    currentLang = newLang;
    setLangState(newLang);
    await AsyncStorage.setItem('app_lang', newLang);
  }, []);

  const isRTL = lang === 'ar' || lang === 'he';

  return { t, lang, setLang, isRTL };
}
