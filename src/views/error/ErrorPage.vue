<script lang="ts" setup>
import { useRouter } from 'vue-router'

interface Props {
  code: string
  title: string
  description: string
}

defineProps<Props>()
const router = useRouter()
</script>

<template>
  <div class="error-page">
    <div class="error-content">
      <div class="error-code">{{ code }}</div>
      <h1 class="error-title">{{ title }}</h1>
      <p class="error-desc">{{ description }}</p>
      <div class="actions">
        <el-button type="primary" @click="router.push('/')">На главную</el-button>
        <el-button @click="router.back()">Назад</el-button>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.error-page { display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 24px; background: var(--color-bg); }
.error-content { text-align: center; max-width: 480px; }
.error-code { font-size: 96px; font-weight: 800; line-height: 1; letter-spacing: -3px; background: linear-gradient(135deg, #2563eb, #1d4ed8); -webkit-background-clip: text; background-clip: text; color: transparent; margin-bottom: 16px; }
.error-title { margin: 0 0 12px; font-size: 22px; font-weight: 600; color: var(--color-text); letter-spacing: -0.3px; }
.error-desc { margin: 0 0 28px; font-size: 14px; color: var(--color-text-muted); line-height: 1.6; }
.actions { display: flex; gap: 12px; justify-content: center; }
</style>
