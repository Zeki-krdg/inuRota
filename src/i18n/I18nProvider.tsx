import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { TextStyle } from 'react-native';

import { dictionaries, Lang, TKey } from './translations';

// Dil tercihi telefona aittir -> AsyncStorage (Hafta 8, "tema, dil" ornegi)
const LANG_KEY = 'nereyegit_lang';

interface I18nValue {
  lang: Lang;
  isRTL: boolean;
  ready: boolean;
  setLang: (lang: Lang) => Promise<void>;
  t: (key: TKey, params?: Record<string, string | number>) => string;
  // Arapca icin saga yasli metin, ters satir yonu
  textAlign: TextStyle['textAlign'];
  row: 'row' | 'row-reverse';
  dateLocale: string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('tr');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const loadLang = async () => {
      try {
        const saved = await AsyncStorage.getItem(LANG_KEY);
        if (saved === 'tr' || saved === 'en' || saved === 'ar') {
          setLangState(saved);
        }
      } catch {
        // okunamazsa varsayilan Turkce ile devam
      } finally {
        setReady(true);
      }
    };
    loadLang();
  }, []);

  const setLang = async (newLang: Lang) => {
    setLangState(newLang);
    try {
      await AsyncStorage.setItem(LANG_KEY, newLang);
    } catch {
      // kaydedilemese de bu oturumda dil degisir
    }
  };

  const t = (key: TKey, params?: Record<string, string | number>) => {
    let text = dictionaries[lang][key] ?? dictionaries.tr[key] ?? key;
    if (params) {
      for (const [name, value] of Object.entries(params)) {
        text = text.replace(`{${name}}`, String(value));
      }
    }
    return text;
  };

  const isRTL = lang === 'ar';

  const value: I18nValue = {
    lang,
    isRTL,
    ready,
    setLang,
    t,
    textAlign: isRTL ? 'right' : 'left',
    row: isRTL ? 'row-reverse' : 'row',
    dateLocale: lang === 'ar' ? 'ar' : lang === 'en' ? 'en-GB' : 'tr-TR',
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (ctx === null) {
    throw new Error('useI18n, I18nProvider icinde kullanilmali');
  }
  return ctx;
}

// Veritabanindaki cok dilli alanlardan secili dili alir; bossa Turkceye duser.
export function pick(lang: Lang, trValue: string | null, enValue: string | null, arValue: string | null): string {
  const value = lang === 'en' ? enValue : lang === 'ar' ? arValue : trValue;
  if (value !== null && value.trim().length > 0) return value;
  return trValue ?? '';
}
