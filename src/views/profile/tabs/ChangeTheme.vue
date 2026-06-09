<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { useSettingsStore } from '@/stores/settings'
import { setLocale } from '@/i18n'
import { useI18n } from 'vue-i18n'

const settings = useSettingsStore()
const { isDark } = storeToRefs(settings)
const { locale } = useI18n()

function setLang(l: 'ru' | 'uz' | 'en') {
  setLocale(l)
  locale.value = l
}
</script>

<template>
  <div class="tab">
    <h3 class="section">Внешний вид</h3>
    <div class="cards">
      <button class="theme-card" :class="{ active: !isDark }" @click="settings.isDark = false">
        <div class="preview light"></div>
        <span>Светлая</span>
      </button>
      <button class="theme-card" :class="{ active: isDark }" @click="settings.isDark = true">
        <div class="preview dark"></div>
        <span>Тёмная</span>
      </button>
    </div>

    <h3 class="section">Язык</h3>
    <div class="lang-grid">
      <button class="lang-card" :class="{ active: locale === 'ru' }" @click="setLang('ru')">
        <span class="lang-code">RU</span><span>Русский</span>
      </button>
      <button class="lang-card" :class="{ active: locale === 'uz' }" @click="setLang('uz')">
        <span class="lang-code">UZ</span><span>O'zbekcha</span>
      </button>
      <button class="lang-card" :class="{ active: locale === 'en' }" @click="setLang('en')">
        <span class="lang-code">EN</span><span>English</span>
      </button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.tab { padding: 24px 0; }
.section { font-size: 13px; font-weight: 600; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.3px; margin: 0 0 12px; }
.section:not(:first-child) { margin-top: 28px; }
.cards { display: flex; gap: 16px; }
.theme-card { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 16px; background: var(--color-surface); border: 2px solid var(--color-border); border-radius: var(--radius-lg); cursor: pointer; transition: var(--transition); font-size: 13px; font-weight: 500; color: var(--color-text); }
.theme-card:hover { border-color: var(--color-border-strong); }
.theme-card.active { border-color: var(--color-primary); box-shadow: 0 0 0 3px var(--color-primary-soft); }
.preview { width: 120px; height: 80px; border-radius: var(--radius); }
.preview.light { background: linear-gradient(135deg, #fafafa, #e5e7eb); border: 1px solid #ececec; }
.preview.dark { background: linear-gradient(135deg, #0f1115, #1f2330); border: 1px solid #262a35; }
.lang-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; max-width: 480px; }
.lang-card { display: flex; align-items: center; gap: 12px; padding: 14px 16px; background: var(--color-surface); border: 2px solid var(--color-border); border-radius: var(--radius); cursor: pointer; transition: var(--transition); font-size: 13px; color: var(--color-text); }
.lang-card:hover { border-color: var(--color-border-strong); }
.lang-card.active { border-color: var(--color-primary); }
.lang-code { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 24px; background: var(--color-surface-2); border-radius: var(--radius-sm); font-size: 11px; font-weight: 700; color: var(--color-text-muted); letter-spacing: 0.3px; }
.lang-card.active .lang-code { background: var(--color-primary); color: #fff; }
</style>
