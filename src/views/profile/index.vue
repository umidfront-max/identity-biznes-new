<script lang="ts" setup>
import { ref } from 'vue'
import ProfileInfo from './tabs/MyInfo.vue'
import ProfilePassword from './tabs/ChangePassword.vue'
import ProfileTheme from './tabs/ChangeTheme.vue'
import ProfileLogs from './tabs/OwnLogs.vue'

const activeTab = ref('info')
</script>

<template>
  <div class="page">
    <div class="page-header"><h1>Профиль</h1></div>
    <el-tabs v-model="activeTab" class="profile-tabs">
      <el-tab-pane label="Мои данные" name="info"><ProfileInfo /></el-tab-pane>
      <el-tab-pane label="Пароль" name="password"><ProfilePassword /></el-tab-pane>
      <el-tab-pane label="Тема" name="theme"><ProfileTheme /></el-tab-pane>
      <el-tab-pane label="Журнал" name="logs"><ProfileLogs /></el-tab-pane>
    </el-tabs>
  </div>
</template>

<style lang="scss" scoped>
.page { padding: 24px; }
.page-header { margin-bottom: 20px; }
.page-header h1 { margin: 0; font-size: 22px; font-weight: 600; color: var(--color-text); letter-spacing: -0.3px; }
.profile-tabs { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: 0 20px; }
:deep(.el-tabs__header) { margin-bottom: 0; }
:deep(.el-tabs__item) { font-weight: 500; color: var(--color-text-muted); }
:deep(.el-tabs__item.is-active) { color: var(--color-primary); }
:deep(.el-tabs__active-bar) { background: var(--color-primary); }
</style>
