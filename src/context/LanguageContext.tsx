import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language } from '../types';

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (kaText: string, enText: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('kasoto_lang');
    return (saved === 'en' || saved === 'ka') ? saved : 'ka';
  });

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem('kasoto_lang', newLang);
  };

  const toggleLang = () => {
    setLang(lang === 'ka' ? 'en' : 'ka');
  };

  const t = (kaText: string, enText: string): string => {
    return lang === 'ka' ? kaText : enText;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
