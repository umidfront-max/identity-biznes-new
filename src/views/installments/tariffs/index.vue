<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import UniversalTable from '@/components/UniversalTable.vue'
import IconButton from '@/components/IconButton.vue'
import TariffModal from './Modal.vue'
import { tariffsApi, type Tariff } from '@/services/tariffs'

const router = useRouter()
const items = ref<Tariff[]>([])
const total = ref(0)
const loading = ref(false)
const modalRef = ref<InstanceType<typeof TariffModal>>()
const lastParams = ref<any>({ page: 1, per_page: 10, search: null, sort: null })

const fmtMoney = (v: number) => new Intl.NumberFormat('ru-RU').format(v) + ' сум'

const columns = [
  { prop: 'name', label: 'Название', sortable: true },
  { prop: 'min_amount', label: 'Мин. сумма', formatter: (r: Tariff) => fmtMoney(r.min_amount) },
  { prop: 'max_amount', label: 'Макс. сумма', formatter: (r: Tariff) => fmtMoney(r.max_amount) },
  { prop: 'interest_rate', label: 'Ставка', width: 100, formatter: (r: Tariff) => `${r.interest_rate}%` },
  { prop: 'max_term', label: 'Срок, мес', width: 120, formatter: (r: Tariff) => `${r.min_term}-${r.max_term}` },
]

async function load(params: any) {
  lastParams.value = params
  loading.value = true
  const [err, res] = await tariffsApi.list(params)
  loading.value = false
  if (err || !res) return
  items.value = res.data
  total.value = res.meta.total
}

const openCreate = () => modalRef.value?.open()
const openEdit = (row: Tariff) => modalRef.value?.open(row)
const openDetail = (row: Tariff) => router.push({ name: 'tariff-single', params: { id: row.id } })

async function remove(row: Tariff) {
  try { await ElMessageBox.confirm(`Удалить тариф "${row.name}"?`, 'Confirm', { type: 'warning' }) } catch { return }
  const [err] = await tariffsApi.remove([row.id])
  if (err) return
  ElMessage.success('Удалено')
  load(lastParams.value)
}
</script>

<template>
  <div class="page">
    <div class="page-header"><h1>Тарифы</h1></div>
    <UniversalTable :items="items" :columns="columns" :total="total" :loading="loading" search-placeholder="Поиск тарифов" @query="load">
      <template #toolbar-actions><el-button type="primary" @click="openCreate">+ Добавить</el-button></template>
      <template #row-actions="{ row }">
        <div class="row-actions">
          <IconButton variant="view" @click="openDetail(row)" />
          <IconButton variant="edit" @click="openEdit(row)" />
          <IconButton variant="delete" @click="remove(row)" />
        </div>
      </template>
    </UniversalTable>
    <TariffModal ref="modalRef" @saved="load(lastParams)" />
  </div>
</template>

<style lang="scss" scoped>
.page { padding: 24px; }
.page-header { margin-bottom: 20px; }
.page-header h1 { margin: 0; font-size: 22px; font-weight: 600; color: var(--color-text); letter-spacing: -0.3px; }
.row-actions { display: flex; gap: 6px; justify-content: center; }
</style>
