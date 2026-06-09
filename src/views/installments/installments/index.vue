<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import UniversalTable from '@/components/UniversalTable.vue'
import IconButton from '@/components/IconButton.vue'
import { installmentsApi, type Installment } from '@/services/installments'

const router = useRouter()
const items = ref<Installment[]>([])
const total = ref(0)
const loading = ref(false)
const lastParams = ref<any>({ page: 1, per_page: 10, search: null, sort: null })

const fmtMoney = (v: number) => new Intl.NumberFormat('ru-RU').format(v)
const statusMap: Record<string, { label: string; color: string }> = {
  pending: { label: 'Ожидает', color: '#6b7280' },
  active: { label: 'Активна', color: '#10b981' },
  frozen: { label: 'Заморожена', color: '#f59e0b' },
  cancelled: { label: 'Отменена', color: '#ef4444' },
  finished: { label: 'Завершена', color: '#3b82f6' },
}

const columns = [
  { prop: 'customer_name', label: 'Клиент', sortable: true },
  { prop: 'tariff_name', label: 'Тариф' },
  { prop: 'amount', label: 'Сумма', formatter: (r: Installment) => fmtMoney(r.amount) },
  { prop: 'term', label: 'Срок', width: 100, formatter: (r: Installment) => `${r.term} мес` },
  { prop: 'status', label: 'Статус', width: 140 },
]

async function load(params: any) {
  lastParams.value = params
  loading.value = true
  const [err, res] = await installmentsApi.list(params)
  loading.value = false
  if (err || !res) return
  items.value = res.data
  total.value = res.meta.total
}

const openCreate = () => router.push({ name: 'installment-create' })
const openDetail = (row: Installment) => router.push({ name: 'installment-single', params: { id: row.id } })

async function remove(row: Installment) {
  try { await ElMessageBox.confirm('Удалить рассрочку?', 'Confirm', { type: 'warning' }) } catch { return }
  const [err] = await installmentsApi.remove([row.id])
  if (err) return
  ElMessage.success('Удалено')
  load(lastParams.value)
}
</script>

<template>
  <div class="page">
    <div class="page-header"><h1>Рассрочки</h1></div>
    <UniversalTable :items="items" :columns="columns" :total="total" :loading="loading" search-placeholder="Поиск рассрочек" @query="load">
      <template #toolbar-actions><el-button type="primary" @click="openCreate">+ Создать</el-button></template>
      <template #cell-status="{ row }">
        <span class="status-chip" :style="{ background: (statusMap[row.status]?.color || '#999') + '20', color: statusMap[row.status]?.color || '#999' }">
          {{ statusMap[row.status]?.label || row.status }}
        </span>
      </template>
      <template #row-actions="{ row }">
        <div class="row-actions">
          <IconButton variant="view" @click="openDetail(row)" />
          <IconButton variant="delete" @click="remove(row)" />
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
