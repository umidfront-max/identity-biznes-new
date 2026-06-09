<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import UniversalTable from '@/components/UniversalTable.vue'
import IconButton from '@/components/IconButton.vue'
import BranchModal from './Modal.vue'
import { branchesApi, type Branch } from '@/services/branches'

const router = useRouter()
const items = ref<Branch[]>([])
const total = ref(0)
const loading = ref(false)
const modalRef = ref<InstanceType<typeof BranchModal>>()

const columns = [
  { prop: 'name', label: 'Имя', sortable: true },
  { prop: 'address', label: 'Адрес', sortable: true },
  { prop: 'inn', label: 'ИНН' },
]

async function load(params: any) {
  loading.value = true
  const [err, res] = await branchesApi.list(params)
  loading.value = false
  if (err || !res) return
  items.value = res.data
  total.value = res.meta.total
}

function openCreate() {
  modalRef.value?.open()
}

function openEdit(row: Branch) {
  modalRef.value?.open(row)
}

function openDetail(row: Branch) {
  router.push({ name: 'branch-single', params: { id: row.id } })
}

async function remove(row: Branch) {
  try {
    await ElMessageBox.confirm(`Delete "${row.name}"?`, 'Confirm', { type: 'warning' })
  } catch {
    return
  }
  const [err] = await branchesApi.remove([row.id])
  if (err) return
  ElMessage.success('Deleted')
  // Reload with last query params
  load({ page: 1, per_page: 10, search: null, sort: null })
}
</script>

<template>
  <div class="page">
    <div class="page-header">
      <h1>Филиалы</h1>
    </div>

    <UniversalTable :items="items" :columns="columns" :total="total" :loading="loading" search-placeholder="Поиск по филиалам" @query="load">
      <template #toolbar-actions>
        <el-button type="primary" @click="openCreate">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width: 16px; height: 16px; margin-right: 6px">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Добавить
        </el-button>
      </template>

      <template #row-actions="{ row }">
        <div class="row-actions">
          <IconButton variant="view" @click="openDetail(row)" />
          <IconButton variant="edit" @click="openEdit(row)" />
          <IconButton variant="delete" @click="remove(row)" />
        </div>
      </template>
    </UniversalTable>

    <BranchModal ref="modalRef" @saved="load({ page: 1, per_page: 10, search: null, sort: null })" />
  </div>
</template>

<style lang="scss" scoped>
.page {
  padding: 24px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  color: var(--color-text);
  letter-spacing: -0.3px;
}

.row-actions {
  display: flex;
  gap: 6px;
  justify-content: center;
}
</style>
