<script lang="ts" setup>
import { ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import UniversalTable from '@/components/UniversalTable.vue'
import IconButton from '@/components/IconButton.vue'
import PhoneModal from './PhoneModal.vue'
import { customerPhoneApi, type CustomerPhone } from '@/services/customers'

const props = defineProps<{ customerId: number }>()
const items = ref<CustomerPhone[]>([])
const total = ref(0)
const loading = ref(false)
const modalRef = ref<InstanceType<typeof PhoneModal>>()
const lastParams = ref<any>({ page: 1, per_page: 10, search: null, sort: null })

const columns = [
  { prop: 'type', label: 'Тип', width: 120 },
  { prop: 'phone', label: 'Телефон' },
  { prop: 'is_verified', label: 'Подтверждён', width: 140, formatter: (r: CustomerPhone) => (r.is_verified ? 'Да' : 'Нет') },
]

async function load(params: any) {
  if (!props.customerId) return
  lastParams.value = params
  loading.value = true
  const [err, res] = await customerPhoneApi.list(props.customerId, params)
  loading.value = false
  if (err || !res) return
  items.value = res.data
  total.value = res.meta.total
}

watch(() => props.customerId, (id) => { if (id) load(lastParams.value) }, { immediate: true })

const openCreate = () => modalRef.value?.open()
const openEdit = (row: CustomerPhone) => modalRef.value?.open(row)

async function remove(row: CustomerPhone) {
  try { await ElMessageBox.confirm('Удалить телефон?', 'Confirm', { type: 'warning' }) } catch { return }
  const [err] = await customerPhoneApi.remove(props.customerId, [row.id])
  if (err) return
  ElMessage.success('Удалено')
  load(lastParams.value)
}
</script>

<template>
  <div class="tab">
    <UniversalTable :items="items" :columns="columns" :total="total" :loading="loading" search-placeholder="Поиск" @query="load">
      <template #toolbar-actions>
        <el-button type="primary" @click="openCreate">+ Телефон</el-button>
      </template>
      <template #row-actions="{ row }">
        <div class="row-actions">
          <IconButton variant="edit" @click="openEdit(row)" />
          <IconButton variant="delete" @click="remove(row)" />
        </div>
      </template>
    </UniversalTable>
    <PhoneModal ref="modalRef" :customer-id="customerId" @saved="load(lastParams)" />
  </div>
</template>

<style lang="scss" scoped>
.tab { padding: 24px 0; }
.row-actions { display: flex; gap: 6px; justify-content: center; }
</style>
