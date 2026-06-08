import { createI18n } from 'vue-i18n'
import en from './en/index'
import ru from './ru/index'
import uz from './uz/index'

const stored = (typeof localStorage !== 'undefined' && localStorage.getItem('lang')) || 'ru'

export const i18n = createI18n({
  legacy: false,
  locale: stored,
  fallbackLocale: 'ru',
  messages: { en, ru, uz },
})

export function setLocale(locale: 'ru' | 'uz' | 'en') {
  i18n.global.locale.value = locale
  localStorage.setItem('lang', locale)
}
