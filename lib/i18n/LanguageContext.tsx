'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import uz from '../../dictionaries/uz.json'
import ru from '../../dictionaries/ru.json'
import en from '../../dictionaries/en.json'

type Language = 'uz' | 'ru' | 'en'
type Dictionary = typeof uz

const dictionaries: Record<Language, Dictionary> = {
  uz,
  ru,
  en,
}

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: keyof Dictionary) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('uz')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Load from localStorage on client side mount
    const saved = localStorage.getItem('teztop_lang') as Language
    if (saved && dictionaries[saved]) {
      setLanguageState(saved)
    }
    setMounted(true)
  }, [])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem('teztop_lang', lang)
    // Optional: Also set a cookie if we need server-side rendering support later
    document.cookie = `NEXT_LOCALE=${lang}; path=/; max-age=31536000`
  }

  const t = (key: keyof Dictionary): string => {
    const dict = dictionaries[language]
    return dict[key] || uz[key] || key
  }

  // Prevent hydration mismatch by avoiding rendering heavy locale-dependent stuff until mounted,
  // but we STILL need to provide the context so hooks don't crash.
  
  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      <div style={{ visibility: mounted ? 'visible' : 'hidden' }}>
        {children}
      </div>
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
