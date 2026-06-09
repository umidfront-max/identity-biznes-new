<script lang="ts" setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { useSettingsStore } from '@/stores/settings'
import { setLocale } from '@/i18n'
import { notifications, markAllRead, dismiss } from '@/services/notifications'

const unread = computed(() => notifications.value.filter((n) => n.unread).length)

const router = useRouter()
const route = useRoute()
const { locale, t } = useI18n()
const auth = useAuthStore()
const settings = useSettingsStore()
const { user } = storeToRefs(auth)
const { isDark } = storeToRefs(settings)

const initials = computed(() => {
  if (!user.value) return 'U'
  return ((user.value.first_name?.[0] || '') + (user.value.last_name?.[0] || '')).toUpperCase() || 'U'
})

const currentLangCode = computed(() => {
  if (locale.value === 'uz') return 'UZ'
  if (locale.value === 'en') return 'EN'
  return 'RU'
})

function changeLang(code: 'ru' | 'uz' | 'en') {
  setLocale(code)
}

function logout() {
  auth.clear()
  router.push('/login')
}

const pageTitle = computed(() => {
  const key = (route.meta.titleKey || route.meta.title) as string
  if (!key) return ''
  const translated = t(key)
  return translated === key ? key : translated
})
</script>

<template>
  <header class="app-header">
    <div class="header-left">
      <h2 class="page-name">{{ pageTitle }}</h2>
    </div>

    <div class="header-right">
      <el-dropdown @command="changeLang">
        <button class="chip chip-lang">
          {{ currentLangCode }}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="ru">RU — Русский</el-dropdown-item>
            <el-dropdown-item command="uz">UZ — O'zbekcha</el-dropdown-item>
            <el-dropdown-item command="en">EN — English</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>

      <button class="chip chip-icon" :title="isDark ? 'Light mode' : 'Dark mode'" @click="settings.toggleDark()">
        <svg v-if="isDark" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="5" />
          <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="#111" stroke="#111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </button>

      <el-popover placement="bottom-end" :width="340" trigger="click" popper-class="notif-popper">
        <template #reference>
          <button class="chip chip-icon notif-trigger" title="Notifications">
            <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="0">
              <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6V11c0-3.07-1.63-5.64-4.5-6.32V4a1.5 1.5 0 1 0-3 0v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
            </svg>
            <span v-if="unread" class="notif-dot">{{ unread }}</span>
          </button>
        </template>

        <div class="notif-head">
          <strong>Уведомления</strong>
          <button class="notif-mark" :disabled="!unread" @click="markAllRead">Прочитано всё</button>
        </div>
        <div class="notif-list">
          <div v-for="n in notifications" :key="n.id" class="notif-item" :class="{ unread: n.unread }">
            <div class="notif-dotcolor" :class="n.type || 'info'"></div>
            <div class="notif-body">
              <div class="notif-title">{{ n.title }}</div>
              <div class="notif-text">{{ n.body }}</div>
              <div class="notif-time">{{ n.created_at }}</div>
            </div>
            <button class="notif-close" @click="dismiss(n.id)" title="Удалить">×</button>
          </div>
          <div v-if="!notifications.length" class="notif-empty">Нет уведомлений</div>
        </div>
      </el-popover>

      <el-dropdown @command="logout">
        <div class="avatar-dropdown">
          <span class="avatar-mark">{{ initials }}</span>
          <div class="avatar-info">
            <h3>{{ user?.first_name }} {{ user?.last_name }}</h3>
            <p>{{ user?.username }}</p>
          </div>
          <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="logout">{{ $t('logout') }}</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<style lang="scss" scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 60px;
  padding: 0 24px;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.page-name {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
  letter-spacing: -0.2px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 40px;
  padding: 0 12px;
  background: var(--color-surface-2);
  border: none;
  border-radius: var(--radius-lg);
  color: var(--color-text);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition);
}

.chip:hover {
  background: var(--color-border);
}

.chip-icon {
  width: 40px;
  padding: 0;
  justify-content: center;
}

.chip svg {
  width: 18px;
  height: 18px;
}

.chip-lang svg {
  width: 14px;
  height: 14px;
}

.avatar-dropdown {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 12px 4px 4px;
  margin-left: 4px;
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: background 0.15s ease;
}

.avatar-dropdown:hover {
  background: var(--color-surface-2);
}

.avatar-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  letter-spacing: -0.3px;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  border-radius: var(--radius);
  box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25);
}

.avatar-info {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.avatar-info h3 {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text);
}

.avatar-info p {
  margin: 2px 0 0;
  font-size: 11px;
  color: var(--color-text-muted);
}

.chev {
  width: 16px;
  height: 16px;
  color: var(--color-text-muted);
  margin-left: 4px;
}

.notif-trigger { position: relative; }
.notif-dot {
  position: absolute;
  top: 4px;
  right: 4px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  font-size: 10px;
  font-weight: 700;
  color: #fff;
  background: var(--color-danger);
  border: 2px solid var(--color-surface);
  border-radius: 8px;
  line-height: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>

<style lang="scss">
.notif-popper { padding: 0 !important; }
.notif-head { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-bottom: 1px solid var(--color-border); }
.notif-head strong { font-size: 14px; color: var(--color-text); }
.notif-mark { padding: 4px 8px; font-size: 12px; color: var(--color-primary); background: transparent; border: none; cursor: pointer; }
.notif-mark:disabled { color: var(--color-text-soft); cursor: not-allowed; }
.notif-mark:not(:disabled):hover { background: var(--color-primary-soft); border-radius: var(--radius-sm); }
.notif-list { max-height: 360px; overflow-y: auto; }
.notif-item { display: flex; gap: 10px; padding: 12px 14px; border-bottom: 1px solid var(--color-border); position: relative; }
.notif-item:last-child { border-bottom: none; }
.notif-item.unread { background: var(--color-primary-soft); }
.notif-dotcolor { flex-shrink: 0; width: 8px; height: 8px; margin-top: 6px; border-radius: 50%; background: #3b82f6; }
.notif-dotcolor.success { background: #10b981; }
.notif-dotcolor.warning { background: #f59e0b; }
.notif-dotcolor.danger { background: #ef4444; }
.notif-body { flex: 1; min-width: 0; }
.notif-title { font-size: 13px; font-weight: 600; color: var(--color-text); margin-bottom: 2px; }
.notif-text { font-size: 12px; color: var(--color-text-muted); line-height: 1.4; }
.notif-time { font-size: 11px; color: var(--color-text-soft); margin-top: 4px; }
.notif-close { position: absolute; top: 10px; right: 10px; width: 20px; height: 20px; padding: 0; font-size: 18px; line-height: 1; color: var(--color-text-soft); background: transparent; border: none; cursor: pointer; }
.notif-close:hover { color: var(--color-danger); }
.notif-empty { padding: 32px 16px; text-align: center; font-size: 13px; color: var(--color-text-muted); }
</style>
