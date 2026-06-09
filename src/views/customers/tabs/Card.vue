<script lang="ts" setup>
import { ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import UniversalTable from '@/components/UniversalTable.vue'
import IconButton from '@/components/IconButton.vue'
import CardModal from './CardModal.vue'
import { customerCardApi, type CustomerCard } from '@/services/customers'

const props = defineProps<{ customerId: number }>()
const items = ref<CustomerCard[]>([])
const total = ref(0)
const loading = ref(false)
const modalRef = ref<InstanceType<typeof CardModal>>()
const lastParams = ref<any>({ page: 1, per_page: 10, search: null, sort: null })

const columns = [
  { prop: 'type', label: 'Тип', width: 100 },
  { prop: 'number', label: 'Номер карты' },
  { prop: 'holder_name', label: 'Держатель' },
  { prop: 'expiry', label: 'Срок', width: 120 },
]

async function load(params: any) {
  if (!props.customerId) return
  lastParams.value = params
  loading.value = true
  const [err, res] = await customerCardApi.list(props.customerId, params)
  loading.value = false
  if (err || !res) return
  items.value = res.data
  total.value = res.meta.total
}

watch(() => props.customerId, (id) => { if (id) load(lastParams.value) }, { immediate: true })

const openCreate = () => modalRef.value?.open()
const openEdit = (row: CustomerCard) => modalRef.value?.open(row)

async function remove(row: CustomerCard) {
  try { await ElMessageBox.confirm('Удалить карту?', 'Confirm', { type: 'warning' }) } catch { return }
  const [err] = await customerCardApi.remove(props.customerId, [row.id])
  if (err) return
  ElMessage.success('Удалено')
  load(lastParams.value)
}
</script>

<template>
  <div class="tab">
    <UniversalTable :items="items" :columns="columns" :total="total" :loading="loading" search-placeholder="Поиск" @query="load">
      <template #toolbar-actions>
        <el-button type="primary" @click="openCreate">+ Карта</el-button>
      </template>
      <template #cell-number="{ value }">
        <span class="card-num">{{ value }}</span>
      </template>
      <template #row-actions="{ row }">
        <div class="row-actions">
          <IconButton variant="edit" @click="openEdit(row)" />
          <IconButton variant="delete" @click="remove(row)" />
        </div>
      </template>
    </UniversalTable>
    <CardModal ref="modalRef" :customer-id="customerId" @saved="load(lastParams)" />
  </div>
</template>

<style lang="scss" scoped>
.tab { padding: 24px 0; }
.row-actions { display: flex; gap: 6px; justify-content: center; }
.card-num { font-family: 'Courier New', monospace; font-weight: 600; letter-spacing: 1px; }
</style>
