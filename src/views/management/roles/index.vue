<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import UniversalTable from '@/components/UniversalTable.vue'
import IconButton from '@/components/IconButton.vue'
import RoleModal from './Modal.vue'
import { rolesApi, type Role } from '@/services/roles'

const router = useRouter()
const items = ref<Role[]>([])
const total = ref(0)
const loading = ref(false)
const modalRef = ref<InstanceType<typeof RoleModal>>()
const lastParams = ref<any>({ page: 1, per_page: 10, search: null, sort: null })

const columns = [
  { prop: 'name', label: 'Название', sortable: true },
  { prop: 'description', label: 'Описание' },
]

async function load(params: any) {
  lastParams.value = params
  loading.value = true
  const [err, res] = await rolesApi.list(params)
  loading.value = false
  if (err || !res) return
  items.value = res.data
  total.value = res.meta.total
}

const openCreate = () => modalRef.value?.open()
const openEdit = (row: Role) => modalRef.value?.open(row)
const openDetail = (row: Role) => router.push({ name: 'role-single', params: { id: row.id } })

async function remove(row: Role) {
  try {
    await ElMessageBox.confirm(`Delete role "${row.name}"?`, 'Confirm', { type: 'warning' })
  } catch {
    return
  }
  const [err] = await rolesApi.remove([row.id])
  if (err) return
  ElMessage.success('Deleted')
  load(lastParams.value)
}
</script>

<template>
  <div class="page">
    <div class="page-header"><h1>Роли</h1></div>

    <UniversalTable :items="items" :columns="columns" :total="total" :loading="loading" search-placeholder="Поиск" @query="load">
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

    <RoleModal ref="modalRef" @saved="load(lastParams)" />
  </div>
</template>

<style lang="scss" scoped>
.page { padding: 24px; }
.page-header { margin-bottom: 20px; }
.page-header h1 { margin: 0; font-size: 22px; font-weight: 600; color: var(--color-text); letter-spacing: -0.3px; }
.row-actions { display: flex; gap: 6px; justify-content: center; }
</style>
