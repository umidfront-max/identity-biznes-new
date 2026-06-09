<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import UniversalTable from '@/components/UniversalTable.vue'
import IconButton from '@/components/IconButton.vue'
import CustomerModal from './Modal.vue'
import { customersApi, type Customer } from '@/services/customers'

const router = useRouter()
const items = ref<Customer[]>([])
const total = ref(0)
const loading = ref(false)
const modalRef = ref<InstanceType<typeof CustomerModal>>()
const lastParams = ref<any>({ page: 1, per_page: 10, search: null, sort: null })

const columns = [
  { prop: 'first_name', label: 'Имя', sortable: true },
  { prop: 'last_name', label: 'Фамилия', sortable: true },
  { prop: 'phone', label: 'Телефон' },
  { prop: 'passport_pinfl', label: 'ПИНФЛ' },
]

async function load(params: any) {
  lastParams.value = params
  loading.value = true
  const [err, res] = await customersApi.list(params)
  loading.value = false
  if (err || !res) return
  items.value = res.data
  total.value = res.meta.total
}

const openCreate = () => modalRef.value?.open()
const openEdit = (row: Customer) => modalRef.value?.open(row)
const openDetail = (row: Customer) => router.push({ name: 'customer-single', params: { id: row.id } })

async function remove(row: Customer) {
  try {
    await ElMessageBox.confirm(`Delete customer "${row.first_name} ${row.last_name}"?`, 'Confirm', { type: 'warning' })
  } catch {
    return
  }
  const [err] = await customersApi.remove([row.id])
  if (err) return
  ElMessage.success('Deleted')
  load(lastParams.value)
}
</script>

<template>
  <div class="page">
    <div class="page-header"><h1>Клиенты</h1></div>

    <UniversalTable :items="items" :columns="columns" :total="total" :loading="loading" search-placeholder="Поиск клиентов" @query="load">
      <template #toolbar-actions>
        <el-button type="primary" @click="openCreate">+ Добавить</el-button>
      </template>
      <template #row-actions="{ row }">
        <div class="row-actions">
          <IconButton variant="view" @click="openDetail(row)" />
          <IconButton variant="edit" @click="openEdit(row)" />
          <IconButton variant="delete" @click="remove(row)" />
        </div>
      </template>
    </UniversalTable>

    <CustomerModal ref="modalRef" @saved="load(lastParams)" />
  </div>
</template>

<style lang="scss" scoped>
.page { padding: 24px; }
.page-header { margin-bottom: 20px; }
.page-header h1 { margin: 0; font-size: 22px; font-weight: 600; color: var(--color-text); letter-spacing: -0.3px; }
.row-actions { display: flex; gap: 6px; justify-content: center; }
</style>
