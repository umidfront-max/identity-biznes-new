<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import UniversalTable from '@/components/UniversalTable.vue'
import IconButton from '@/components/IconButton.vue'
import UserModal from './Modal.vue'
import { usersApi, type User } from '@/services/users'

const router = useRouter()
const items = ref<User[]>([])
const total = ref(0)
const loading = ref(false)
const modalRef = ref<InstanceType<typeof UserModal>>()
const lastParams = ref<any>({ page: 1, per_page: 10, search: null, sort: null })

const columns = [
  { prop: 'username', label: 'Username', sortable: true },
  { prop: 'first_name', label: 'Имя' },
  { prop: 'last_name', label: 'Фамилия' },
  { prop: 'phone', label: 'Телефон' },
]

async function load(params: any) {
  lastParams.value = params
  loading.value = true
  const [err, res] = await usersApi.list(params)
  loading.value = false
  if (err || !res) return
  items.value = res.data
  total.value = res.meta.total
}

const openCreate = () => modalRef.value?.open()
const openEdit = (row: User) => modalRef.value?.open(row)
const openDetail = (row: User) => router.push({ name: 'user-single', params: { id: row.id } })

async function remove(row: User) {
  try {
    await ElMessageBox.confirm(`Delete user "${row.username}"?`, 'Confirm', { type: 'warning' })
  } catch {
    return
  }
  const [err] = await usersApi.remove([row.id])
  if (err) return
  ElMessage.success('Deleted')
  load(lastParams.value)
}
</script>

<template>
  <div class="page">
    <div class="page-header"><h1>Пользователи</h1></div>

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

    <UserModal ref="modalRef" @saved="load(lastParams)" />
  </div>
</template>

<style lang="scss" scoped>
.page { padding: 24px; }
.page-header { margin-bottom: 20px; }
.page-header h1 { margin: 0; font-size: 22px; font-weight: 600; color: var(--color-text); letter-spacing: -0.3px; }
.row-actions { display: flex; gap: 6px; justify-content: center; }
</style>
