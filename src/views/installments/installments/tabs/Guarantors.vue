<script lang="ts" setup>
import { ref, watch } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import UniversalTable from '@/components/UniversalTable.vue'
import IconButton from '@/components/IconButton.vue'
import { installmentGuarantorApi, getGuarantorDefault, type InstallmentGuarantor } from '@/services/installments'

const props = defineProps<{ installmentId: number }>()
const items = ref<InstallmentGuarantor[]>([])
const total = ref(0)
const loading = ref(false)
const visible = ref(false)
const form = ref(getGuarantorDefault())
const formRef = ref<FormInstance>()
const saving = ref(false)
const isEdit = ref(false)
const lastParams = ref<any>({ page: 1, per_page: 10, search: null, sort: null })

const columns = [
  { prop: 'full_name', label: 'ФИО' },
  { prop: 'phone', label: 'Телефон' },
  { prop: 'relation', label: 'Отношение' },
]

const rules: FormRules = {
  full_name: [{ required: true, message: 'ФИО обязательно', trigger: 'blur' }],
  phone: [{ pattern: /^\+998\d{9}$/, message: 'Формат: +998XXXXXXXXX', trigger: 'blur' }],
}

async function load(params: any) {
  if (!props.installmentId) return
  lastParams.value = params
  loading.value = true
  const [err, res] = await installmentGuarantorApi.list(props.installmentId, params)
  loading.value = false
  if (err || !res) return
  items.value = res.data
  total.value = res.meta.total
}

watch(() => props.installmentId, (id) => { if (id) load(lastParams.value) }, { immediate: true })

function openCreate() {
  form.value = { ...getGuarantorDefault(), installment_id: props.installmentId }
  isEdit.value = false
  visible.value = true
}

function openEdit(item: InstallmentGuarantor) {
  form.value = { ...item }
  isEdit.value = true
  visible.value = true
}

async function save() {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    const api = isEdit.value ? installmentGuarantorApi.update : installmentGuarantorApi.create
    const [err] = await api(props.installmentId, form.value)
    saving.value = false
    if (err) return
    ElMessage.success('OK')
    visible.value = false
    load(lastParams.value)
  })
}

async function remove(row: InstallmentGuarantor) {
  try { await ElMessageBox.confirm('Удалить поручителя?', 'Confirm', { type: 'warning' }) } catch { return }
  const [err] = await installmentGuarantorApi.remove(props.installmentId, [row.id])
  if (err) return
  ElMessage.success('Удалено')
  load(lastParams.value)
}
</script>

<template>
  <div class="tab">
    <UniversalTable :items="items" :columns="columns" :total="total" :loading="loading" search-placeholder="Поиск" @query="load">
      <template #toolbar-actions><el-button type="primary" @click="openCreate">+ Поручитель</el-button></template>
      <template #row-actions="{ row }">
        <div class="row-actions">
          <IconButton variant="edit" @click="openEdit(row)" />
          <IconButton variant="delete" @click="remove(row)" />
        </div>
      </template>
    </UniversalTable>

    <el-dialog v-model="visible" :title="isEdit ? 'Обновить' : 'Новый поручитель'" width="520px">
      <el-form ref="formRef" label-position="top" :model="form" :rules="rules">
        <el-form-item label="ФИО" prop="full_name"><el-input v-model.trim="form.full_name" /></el-form-item>
        <div class="grid">
          <el-form-item label="Серия паспорта" prop="passport_serial"><el-input v-model.trim="form.passport_serial" maxlength="2" /></el-form-item>
          <el-form-item label="Номер паспорта" prop="passport_number"><el-input v-model.trim="form.passport_number" maxlength="7" /></el-form-item>
        </div>
        <el-form-item label="Телефон" prop="phone"><el-input v-model.trim="form.phone" placeholder="+998..." /></el-form-item>
        <el-form-item label="Отношение" prop="relation"><el-input v-model.trim="form.relation" placeholder="Брат, отец..." /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="visible = false">{{ $t('buttons.cancel') }}</el-button>
        <el-button type="primary" :loading="saving" @click="save">{{ $t('buttons.save') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.tab { padding: 24px 0; }
.row-actions { display: flex; gap: 6px; justify-content: center; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; }
</style>
