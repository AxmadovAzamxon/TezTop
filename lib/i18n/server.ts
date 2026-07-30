import { cookies } from 'next/headers'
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

export async function getServerLanguage(): Promise<{ language: Language, t: (key: keyof Dictionary) => string }> {
  const cookieStore = await cookies()
  const localeCookie = cookieStore.get('NEXT_LOCALE')
  
  const language = (localeCookie?.value as Language) || 'uz'
  
  const t = (key: keyof Dictionary): string => {
    const dict = dictionaries[language]
    return dict[key] || uz[key] || key
  }
  
  return { language, t }
}
