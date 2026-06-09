<script lang="ts" setup>
import { ref } from 'vue'
import UniversalTable from '@/components/UniversalTable.vue'
import { activeLogsApi, type ActivityLog } from '@/services/activeLogs'

const items = ref<ActivityLog[]>([])
const total = ref(0)
const loading = ref(false)

const columns = [
  { prop: 'username', label: 'Пользователь', sortable: true },
  { prop: 'action', label: 'Действие' },
  { prop: 'ip', label: 'IP' },
  { prop: 'device', label: 'Устройство' },
  { prop: 'created_at', label: 'Дата', sortable: true },
]

async function load(params: any) {
  loading.value = true
  const [err, res] = await activeLogsApi.list(params)
  loading.value = false
  if (err || !res) return
  items.value = res.data
  total.value = res.meta.total
}
</script>

<template>
  <div class="page">
    <div class="page-header"><h1>Журнал активности</h1></div>
    <UniversalTable :items="items" :columns="columns" :total="total" :loading="loading" :show-actions="false" search-placeholder="Поиск" @query="load" />
  </div>
</template>

<style lang="scss" scoped>
.page { padding: 24px; }
.page-header { margin-bottom: 20px; }
.page-header h1 { margin: 0; font-size: 22px; font-weight: 600; color: var(--color-text); letter-spacing: -0.3px; }
</style>
