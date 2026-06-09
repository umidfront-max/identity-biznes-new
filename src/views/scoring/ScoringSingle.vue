<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { statusMap } from '@/services/scoring'

interface Props {
  title: string
  fetchOne: (id: number) => Promise<[Error | null, any]>
}

const props = defineProps<Props>()
const route = useRoute()
const router = useRouter()
const item = ref<any>({})
const loading = ref(false)

async function load() {
  const id = Number(route.params.id); if (!id) return
  loading.value = true
  const [err, res] = await props.fetchOne(id)
  loading.value = false
  if (err || !res) return
  item.value = res.data
}

onMounted(load)
</script>

<template>
  <div class="page" v-loading="loading">
    <div class="page-header">
      <button class="back-btn" @click="router.back()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg></button>
      <h1>{{ title }} #{{ item.id }}</h1>
      <span class="status-chip" :style="{ background: (statusMap[item.status]?.color || '#999') + '20', color: statusMap[item.status]?.color || '#999' }">
        {{ statusMap[item.status]?.label || item.status }}
      </span>
    </div>

    <div class="grid">
      <div class="card">
        <h3>Параметры запроса</h3>
        <pre class="json">{{ JSON.stringify(item.request, null, 2) }}</pre>
      </div>
      <div class="card">
        <h3>Ответ</h3>
        <pre class="json">{{ JSON.stringify(item.response, null, 2) }}</pre>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.page { padding: 24px; }
.page-header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
.back-btn { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); color: var(--color-text); cursor: pointer; }
.back-btn:hover { background: var(--color-surface-2); color: var(--color-primary); }
.back-btn svg { width: 18px; height: 18px; }
.page-header h1 { margin: 0; font-size: 22px; font-weight: 600; color: var(--color-text); letter-spacing: -0.3px; flex: 1; }
.status-chip { display: inline-block; padding: 4px 10px; font-size: 11px; font-weight: 600; border-radius: var(--radius-sm); text-transform: uppercase; letter-spacing: 0.3px; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.card { padding: 20px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }
.card h3 { margin: 0 0 12px; font-size: 13px; font-weight: 600; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.3px; }
.json { margin: 0; padding: 12px; background: var(--color-bg); border-radius: var(--radius); font-family: 'Courier New', monospace; font-size: 12px; line-height: 1.5; color: var(--color-text); overflow: auto; max-height: 500px; }
@media (max-width: 900px) { .grid { grid-template-columns: 1fr; } }
</style>
