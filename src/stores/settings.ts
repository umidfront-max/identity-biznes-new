import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useSettingsStore = defineStore('settings', () => {
  const collapsed = ref(localStorage.getItem('sidebar-collapsed') === '1')
  const isDark = ref(localStorage.getItem('theme') === 'dark')

  // Apply dark class on init
  if (isDark.value) document.documentElement.classList.add('dark')

  watch(collapsed, (v) => localStorage.setItem('sidebar-collapsed', v ? '1' : '0'))
  watch(isDark, (v) => {
    localStorage.setItem('theme', v ? 'dark' : 'light')
    document.documentElement.classList.toggle('dark', v)
  })

  function toggleSidebar() {
    collapsed.value = !collapsed.value
  }

  function toggleDark() {
    isDark.value = !isDark.value
  }

  return { collapsed, isDark, toggleSidebar, toggleDark }
})
