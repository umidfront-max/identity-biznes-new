<script lang="ts" setup>
import { onMounted, ref, watch } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import UniversalTable from '@/components/UniversalTable.vue'
import IconButton from '@/components/IconButton.vue'
import { installmentTxApi, getTransactionDefault, type InstallmentTransaction } from '@/services/installments'
import { transactionTypesApi, type TransactionType } from '@/services/transactionTypes'

const props = defineProps<{ installmentId: number }>()
const items = ref<InstallmentTransaction[]>([])
const total = ref(0)
const loading = ref(false)
const types = ref<TransactionType[]>([])
const visible = ref(false)
const form = ref(getTransactionDefault())
const formRef = ref<FormInstance>()
const saving = ref(false)
const lastParams = ref<any>({ page: 1, per_page: 10, search: null, sort: null })
const fmt = (v: number) => new Intl.NumberFormat('ru-RU').format(v)

const columns = [
  { prop: 'type_name', label: 'Тип' },
  { prop: 'amount', label: 'Сумма', formatter: (r: InstallmentTransaction) => fmt(r.amount) },
  { prop: 'comment', label: 'Комментарий' },
  { prop: 'created_at', label: 'Дата', width: 180 },
]

const rules: FormRules = {
  type_id: [{ required: true, type: 'number', min: 1, message: 'Тип обязателен', trigger: 'change' }],
  amount: [{ required: true, type: 'number', min: 1, message: 'Сумма обязательна', trigger: 'change' }],
}

async function load(params: any) {
  if (!props.installmentId) return
  lastParams.value = params
  loading.value = true
  const [err, res] = await installmentTxApi.list(props.installmentId, params)
  loading.value = false
  if (err || !res) return
  items.value = res.data
  total.value = res.meta.total
}

async function loadTypes() {
  const [err, res] = await transactionTypesApi.list({ page: 1, per_page: 100 })
  if (!err && res) types.value = res.data
}

watch(() => props.installmentId, (id) => { if (id) load(lastParams.value) }, { immediate: true })
onMounted(loadTypes)

function openCreate() {
  form.value = { ...getTransactionDefault(), installment_id: props.installmentId }
  visible.value = true
}

async function save() {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    const [err] = await installmentTxApi.create(props.installmentId, form.value)
    saving.value = false
    if (err) return
    ElMessage.success('Создано')
    visible.value = false
    load(lastParams.value)
  })
}

async function remove(row: InstallmentTransaction) {
  try { await ElMessageBox.confirm('Удалить транзакцию?', 'Confirm', { type: 'warning' }) } catch { return }
  const [err] = await installmentTxApi.remove(props.installmentId, [row.id])
  if (err) return
  ElMessage.success('Удалено')
  load(lastParams.value)
}
</script>

<template>
  <div class="tab">
    <UniversalTable :items="items" :columns="columns" :total="total" :loading="loading" search-placeholder="Поиск" @query="load">
      <template #toolbar-actions><el-button type="primary" @click="openCreate">+ Транзакция</el-button></template>
      <template #row-actions="{ row }">
        <div class="row-actions">
          <IconButton variant="delete" @click="remove(row)" />
        </div>
      </template>
    </UniversalTable>

    <el-dialog v-model="visible" title="Новая транзакция" width="460px">
      <el-form ref="formRef" label-position="top" :model="form" :rules="rules">
        <el-form-item label="Тип" prop="type_id">
          <el-select v-model="form.type_id" style="width: 100%">
            <el-option v-for="t in types" :key="t.id" :value="t.id" :label="t.name" />
          </el-select>
        </el-form-item>
        <el-form-item label="Сумма (сум)" prop="amount">
          <el-input-number v-model="form.amount" :min="1" :step="10000" style="width: 100%" />
        </el-form-item>
        <el-form-item label="Комментарий" prop="comment">
          <el-input v-model.trim="form.comment" type="textarea" :rows="2" />
        </el-form-item>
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
</style>
