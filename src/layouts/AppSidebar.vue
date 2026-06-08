<script lang="ts" setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useSettingsStore } from '@/stores/settings'

const router = useRouter()
const route = useRoute()
const settings = useSettingsStore()
const { collapsed } = storeToRefs(settings)

interface NavItem {
  name: string
  title: string
  icon: string
}

const items: NavItem[] = [
  { name: 'dashboard', title: 'Главная', icon: 'home' },
  { name: 'branches', title: 'Филиалы', icon: 'building' },
  { name: 'customers', title: 'Клиенты', icon: 'users' },
]

const activeName = computed(() => route.name as string)

function go(name: string) {
  router.push({ name })
}

const icons: Record<string, string> = {
  home: 'M3 12L12 3l9 9M5 10v10h14V10',
  building: 'M4 21V8l8-5 8 5v13M9 21V12h6v9M9 8h.01M15 8h.01',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
}
</script>

<template>
  <aside class="sidebar" :class="{ collapsed }">
    <div class="sidebar-brand">
      <div class="brand-mark">IB</div>
      <span v-if="!collapsed" class="brand-name">Identity Biznes</span>
    </div>

    <nav class="sidebar-nav">
      <button
        v-for="item in items"
        :key="item.name"
        class="nav-item"
        :class="{ 'is-active': activeName === item.name }"
        :title="item.title"
        @click="go(item.name)"
      >
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path :d="icons[item.icon]" />
        </svg>
        <span v-if="!collapsed" class="nav-label">{{ item.title }}</span>
      </button>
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
.sidebar {
  width: 240px;
  display: flex;
  flex-direction: column;
  background: var(--color-surface);
  border-right: 1px solid var(--color-border);
  transition: width 0.18s ease;

  &.collapsed {
    width: 72px;
  }
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 64px;
  padding: 0 18px;
  border-bottom: 1px solid var(--color-border);
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  font-size: 14px;
  font-weight: 700;
  color: #fff;
  letter-spacing: -0.5px;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  border-radius: var(--radius-lg);
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.25);
}

.brand-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
  letter-spacing: -0.2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar-nav {
  flex: 1;
  padding: 12px 12px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sidebar.collapsed .sidebar-nav {
  padding: 12px 10px;
  align-items: center;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 0 12px;
  height: 40px;
  background: transparent;
  border: none;
  border-radius: var(--radius);
  color: var(--color-text-muted);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  transition: var(--transition);
}

.sidebar.collapsed .nav-item {
  justify-content: center;
  padding: 0;
  width: 44px;
  height: 44px;
}

.nav-item:hover {
  color: var(--color-primary);
  background: var(--color-primary-soft);
}

.nav-item.is-active {
  color: #fff;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
}

.nav-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.nav-label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar-collapse {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 12px;
  width: calc(100% - 24px);
  height: 36px;
  background: var(--color-surface-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  color: var(--color-text-muted);
  cursor: pointer;
  transition: var(--transition);
}

.sidebar.collapsed .sidebar-collapse {
  width: 44px;
  margin: 12px auto;
}

.sidebar-collapse:hover {
  color: var(--color-primary);
  background: var(--color-primary-soft);
  border-color: transparent;
}

.sidebar-collapse svg {
  width: 18px;
  height: 18px;
}
</style>
