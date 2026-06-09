<script lang="ts" setup>
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import UniversalTable from '@/components/UniversalTable.vue'
import IconButton from '@/components/IconButton.vue'
import TxTypeModal from './Modal.vue'
import { transactionTypesApi, type TransactionType } from '@/services/transactionTypes'

const items = ref<TransactionType[]>([])
const total = ref(0)
const loading = ref(false)
const modalRef = ref<InstanceType<typeof TxTypeModal>>()
const lastParams = ref<any>({ page: 1, per_page: 10, search: null, sort: null })

const columns = [
  { prop: 'name', label: 'Название', sortable: true },
  { prop: 'code', label: 'Код', width: 140 },
  { prop: 'is_income', label: 'Тип', width: 120, formatter: (r: TransactionType) => (r.is_income ? 'Приход' : 'Расход') },
]

async function load(params: any) {
  lastParams.value = params
  loading.value = true
  const [err, res] = await transactionTypesApi.list(params)
  loading.value = false
  if (err || !res) return
  items.value = res.data
  total.value = res.meta.total
}

const openCreate = () => modalRef.value?.open()
const openEdit = (row: TransactionType) => modalRef.value?.open(row)

async function remove(row: TransactionType) {
  try { await ElMessageBox.confirm(`Удалить тип "${row.name}"?`, 'Confirm', { type: 'warning' }) } catch { return }
  const [err] = await transactionTypesApi.remove([row.id])
  if (err) return
  ElMessage.success('Удалено')
  load(lastParams.value)
}
</script>

<template>
  <div class="page">
    <div class="page-header"><h1>Типы оплаты</h1></div>
    <UniversalTable :items="items" :columns="columns" :total="total" :loading="loading" search-placeholder="Поиск" @query="load">
      <template #toolbar-actions><el-button type="primary" @click="openCreate">+ Добавить</el-button></template>
      <template #row-actions="{ row }">
        <div class="row-actions">
          <IconButton variant="edit" @click="openEdit(row)" />
          <IconButton variant="delete" @click="remove(row)" />
        </div>
      </template>
    </UniversalTable>
    <TxTypeModal ref="modalRef" @saved="load(lastParams)" />
  </div>
</template>

<style lang="scss" scoped>
.page { padding: 24px; }
.page-header { margin-bottom: 20px; }
.page-header h1 { margin: 0; font-size: 22px; font-weight: 600; color: var(--color-text); letter-spacing: -0.3px; }
.row-actions { display: flex; gap: 6px; justify-content: center; }
</style>
