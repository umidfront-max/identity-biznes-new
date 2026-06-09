<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { useSettingsStore } from '@/stores/settings'

const router = useRouter()
const route = useRoute()
const { t } = useI18n()
const settings = useSettingsStore()
const { collapsed } = storeToRefs(settings)

interface NavItem {
  name?: string
  titleKey: string
  icon: string
  children?: { name: string; titleKey: string }[]
}

const items: NavItem[] = [
  { name: 'dashboard', titleKey: 'nav.dashboard', icon: 'home' },
  { name: 'customers', titleKey: 'nav.customers', icon: 'users' },
  {
    titleKey: 'nav.installments',
    icon: 'wallet',
    children: [
      { name: 'installments', titleKey: 'nav.installments_list' },
      { name: 'tariffs', titleKey: 'nav.tariffs' },
      { name: 'transaction-types', titleKey: 'nav.transaction_types' },
      { name: 'calculator', titleKey: 'nav.calculator' },
    ],
  },
  {
    titleKey: 'nav.management',
    icon: 'settings',
    children: [
      { name: 'branches', titleKey: 'nav.branches' },
      { name: 'users', titleKey: 'nav.users' },
      { name: 'roles', titleKey: 'nav.roles' },
      { name: 'logs', titleKey: 'nav.logs' },
    ],
  },
  {
    titleKey: 'nav.scoring',
    icon: 'chart',
    children: [
      { name: 'credit-history', titleKey: 'nav.credit_history' },
      { name: 'humo', titleKey: 'nav.humo' },
      { name: 'uzcard', titleKey: 'nav.uzcard' },
      { name: 'pension', titleKey: 'nav.pension' },
      { name: 'mib', titleKey: 'nav.mib' },
      { name: 'tax', titleKey: 'nav.tax' },
      { name: 'inps', titleKey: 'nav.inps' },
    ],
  },
  { name: 'profile', titleKey: 'nav.profile', icon: 'user' },
]

const activeName = computed(() => route.name as string)
const expandedGroups = ref<Set<string>>(new Set(['nav.management']))

function isGroupActive(item: NavItem): boolean {
  if (!item.children) return false
  return item.children.some((c) => c.name === activeName.value)
}

function toggleGroup(key: string) {
  if (collapsed.value) return
  if (expandedGroups.value.has(key)) expandedGroups.value.delete(key)
  else expandedGroups.value.add(key)
}

function go(name: string) {
  router.push({ name })
}

const icons: Record<string, string> = {
  home: 'M3 12L12 3l9 9M5 10v10h14V10',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  wallet: 'M21 12V7H5a2 2 0 0 1 0-4h14v4M3 5v14a2 2 0 0 0 2 2h16v-5M16 12a2 2 0 0 0 0 4h4v-4h-4z',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
  chart: 'M3 3v18h18M7 14l4-4 4 4 6-6',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  chevron: 'M6 9l6 6 6-6',
}
</script>

<template>
  <aside class="sidebar" :class="{ collapsed }">
    <div class="sidebar-brand">
      <div class="brand-mark">IB</div>
      <span v-if="!collapsed" class="brand-name">Identity Biznes</span>
    </div>

    <nav class="sidebar-nav">
      <template v-for="item in items" :key="item.titleKey">
        <button
          v-if="item.name"
          class="nav-item"
          :class="{ 'is-active': activeName === item.name }"
          :title="t(item.titleKey)"
          @click="go(item.name)"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path :d="icons[item.icon]" />
          </svg>
          <span v-if="!collapsed" class="nav-label">{{ t(item.titleKey) }}</span>
        </button>

        <div v-else class="nav-group" :class="{ open: expandedGroups.has(item.titleKey) || isGroupActive(item) }">
          <button
            class="nav-item"
            :class="{ 'is-group-active': isGroupActive(item) }"
            :title="t(item.titleKey)"
            @click="toggleGroup(item.titleKey)"
          >
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path :d="icons[item.icon]" />
            </svg>
            <span v-if="!collapsed" class="nav-label">{{ t(item.titleKey) }}</span>
            <svg v-if="!collapsed" class="nav-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path :d="icons.chevron" />
            </svg>
          </button>
          <div v-if="!collapsed" class="nav-children">
            <div>
              <button
                v-for="child in item.children"
                :key="child.name"
                class="nav-child"
                :class="{ 'is-active': activeName === child.name }"
                @click="go(child.name)"
              >
                {{ t(child.titleKey) }}
              </button>
            </div>
          </div>
        </div>
      </template>
    </nav>

    <button class="sidebar-collapse" @click="settings.toggleSidebar()" :title="collapsed ? 'Expand' : 'Collapse'">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path v-if="collapsed" d="M9 18l6-6-6-6" />
        <path v-else d="M15 18l-6-6 6-6" />
      </svg>
    </button>
  </aside>
</template>

<style lang="scss" scoped>
.sidebar { width: 240px; display: flex; flex-direction: column; background: var(--color-surface); border-right: 1px solid var(--color-border); transition: width 0.18s ease; }
.sidebar.collapsed { width: 72px; }
.sidebar-brand { display: flex; align-items: center; gap: 10px; height: 64px; padding: 0 18px; border-bottom: 1px solid var(--color-border); }
.brand-mark { display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; width: 36px; height: 36px; font-size: 14px; font-weight: 700; color: #fff; letter-spacing: -0.5px; background: linear-gradient(135deg, #2563eb, #1d4ed8); border-radius: var(--radius-lg); box-shadow: 0 2px 8px rgba(37, 99, 235, 0.25); }
.brand-name { font-size: 15px; font-weight: 600; color: var(--color-text); letter-spacing: -0.2px; white-space: nowrap; }
.sidebar-nav { flex: 1; padding: 12px; overflow-y: auto; display: flex; flex-direction: column; gap: 2px; }
.sidebar.collapsed .sidebar-nav { padding: 12px 10px; align-items: center; }
.nav-item { display: flex; align-items: center; gap: 12px; width: 100%; padding: 0 12px; height: 40px; background: transparent; border: none; border-radius: var(--radius); color: var(--color-text-muted); font-size: 13px; font-weight: 500; cursor: pointer; text-align: left; transition: var(--transition); }
.sidebar.collapsed .nav-item { justify-content: center; padding: 0; width: 44px; height: 44px; }
.nav-item:hover { color: var(--color-primary); background: var(--color-primary-soft); }
.nav-item.is-active { color: #fff; background: linear-gradient(135deg, #2563eb, #1d4ed8); box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3); }
.nav-item.is-group-active { color: var(--color-primary); background: var(--color-primary-soft); }
.nav-icon { width: 18px; height: 18px; flex-shrink: 0; }
.nav-label { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nav-chev { width: 14px; height: 14px; transition: transform 0.18s ease; }
.nav-group.open .nav-chev { transform: rotate(180deg); }
.nav-children { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.2s ease; overflow: hidden; }
.nav-group.open .nav-children { grid-template-rows: 1fr; }
.nav-children > div { min-height: 0; margin: 4px 0 6px 22px; padding-left: 12px; border-left: 1px solid var(--color-border); display: flex; flex-direction: column; gap: 1px; }
.nav-child { position: relative; display: block; width: 100%; padding: 7px 12px; font-size: 12.5px; font-weight: 500; color: var(--color-text-muted); background: transparent; border: none; border-radius: var(--radius); cursor: pointer; text-align: left; transition: var(--transition); }
.nav-child::before { content: ''; position: absolute; top: 50%; left: -13px; width: 8px; height: 1px; background: var(--color-border); transform: translateY(-50%); opacity: 0; transition: var(--transition); }
.nav-child:hover { color: var(--color-primary); background: var(--color-primary-soft); }
.nav-child:hover::before { opacity: 1; background: var(--color-primary); }
.nav-child.is-active { color: var(--color-primary); font-weight: 600; background: var(--color-primary-soft); }
.nav-child.is-active::before { opacity: 1; background: var(--color-primary); width: 10px; height: 2px; }
.sidebar-collapse { display: flex; align-items: center; justify-content: center; margin: 12px; width: calc(100% - 24px); height: 36px; background: var(--color-surface-2); border: 1px solid var(--color-border); border-radius: var(--radius); color: var(--color-text-muted); cursor: pointer; transition: var(--transition); }
.sidebar.collapsed .sidebar-collapse { width: 44px; margin: 12px auto; }
.sidebar-collapse:hover { color: var(--color-primary); background: var(--color-primary-soft); border-color: transparent; }
.sidebar-collapse svg { width: 18px; height: 18px; }
</style>
