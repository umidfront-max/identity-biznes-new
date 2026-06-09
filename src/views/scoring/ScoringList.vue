<script lang="ts" setup generic="T extends { id: number; status: string; created_at?: string }">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import UniversalTable from '@/components/UniversalTable.vue'
import IconButton from '@/components/IconButton.vue'
import { statusMap } from '@/services/scoring'

interface Props {
  title: string
  fetchList: (params: any) => Promise<[Error | null, any]>
  removeFn?: (ids: number[]) => Promise<[Error | null, any]>
  singleRouteName: string
  extraColumns?: { prop: string; label: string; width?: number | string }[]
  searchPlaceholder?: string
}

const props = withDefaults(defineProps<Props>(), { searchPlaceholder: 'Поиск' })
defineEmits<{ (e: 'create'): void }>()

const router = useRouter()
const items = ref<T[]>([])
const total = ref(0)
const loading = ref(false)
const lastParams = ref<any>({ page: 1, per_page: 10, search: null, sort: null })

const baseColumns = [
  { prop: 'customer_name', label: 'Клиент' },
  ...(props.extraColumns || []),
  { prop: 'status', label: 'Статус', width: 140 },
  { prop: 'created_at', label: 'Дата', width: 180 },
]

async function load(params: any) {
  lastParams.value = params
  loading.value = true
  const [err, res] = await props.fetchList(params)
  loading.value = false
  if (err || !res) return
  items.value = res.data
  total.value = res.meta.total
}

const openDetail = (row: T) => router.push({ name: props.singleRouteName, params: { id: row.id } })

async function remove(row: T) {
  if (!props.removeFn) return
  try { await ElMessageBox.confirm('Удалить запись?', 'Confirm', { type: 'warning' }) } catch { return }
  const [err] = await props.removeFn([row.id])
  if (err) return
  ElMessage.success('Удалено')
  load(lastParams.value)
}

defineExpose({ reload: () => load(lastParams.value) })
</script>

<template>
  <div class="page">
    <div class="page-header"><h1>{{ title }}</h1></div>
    <UniversalTable :items="items" :columns="baseColumns" :total="total" :loading="loading" :search-placeholder="searchPlaceholder" @query="load">
      <template #toolbar-actions>
        <el-button type="primary" @click="$emit('create')">+ Запрос</el-button>
      </template>
      <template #cell-status="{ row }">
        <span class="status-chip" :style="{ background: (statusMap[row.status]?.color || '#999') + '20', color: statusMap[row.status]?.color || '#999' }">
          {{ statusMap[row.status]?.label || row.status }}
        </span>
      </template>
      <template #row-actions="{ row }">
        <div class="row-actions">
          <IconButton variant="view" @click="openDetail(row as T)" />
          <IconButton v-if="removeFn" variant="delete" @click="remove(row as T)" />
        </div>
      </template>
    </UniversalTable>
  </div>
</template>

<style lang="scss" scoped>
.page { padding: 24px; }
.page-header { margin-bottom: 20px; }
.page-header h1 { margin: 0; font-size: 22px; font-weight: 600; color: var(--color-text); letter-spacing: -0.3px; }
.row-actions { display: flex; gap: 6px; justify-content: center; }
.status-chip { display: inline-block; padding: 4px 10px; font-size: 11px; font-weight: 600; border-radius: var(--radius-sm); text-transform: uppercase; letter-spacing: 0.3px; }
</style>
