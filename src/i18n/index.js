import React, { createContext, useContext, useMemo } from 'react';
import en from './en';
import ta from './ta';

export const LANGUAGES = { en, ta };

function resolvePath(obj, path) {
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

export function createTranslator(lang = 'en') {
  const dict = LANGUAGES[lang] || en;
  return function t(key, vars) {
    let val = resolvePath(dict, key);
    if (val === undefined) val = resolvePath(en, key);
    if (val === undefined) return key;
    if (typeof val === 'string' && vars) {
      return val.replace(/\{\{(\w+)\}\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ''));
    }
    return val;
  };
}

const I18nContext = createContext({
  lang: 'en',
  t: createTranslator('en'),
  dict: en,
});

export function I18nProvider({ language = 'en', children }) {
  const value = useMemo(() => {
    const lang = LANGUAGES[language] ? language : 'en';
    return { lang, dict: LANGUAGES[lang], t: createTranslator(lang) };
  }, [language]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
