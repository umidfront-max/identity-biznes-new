<script lang="ts" setup>
import { ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { transactionTypesApi, getTransactionTypeDefault, type TransactionType } from '@/services/transactionTypes'

const emit = defineEmits<{ (e: 'saved'): void }>()

const visible = ref(false)
const form = ref<TransactionType>(getTransactionTypeDefault())
const formRef = ref<FormInstance>()
const saving = ref(false)
const isEdit = ref(false)

const rules: FormRules = {
  name: [{ required: true, message: 'Название обязательно', trigger: 'blur' }],
}

function open(item?: TransactionType) {
  if (item) { form.value = { ...item }; isEdit.value = true }
  else { form.value = getTransactionTypeDefault(); isEdit.value = false }
  visible.value = true
}

function close() { visible.value = false; formRef.value?.resetFields() }

async function save() {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    const api = isEdit.value ? transactionTypesApi.update : transactionTypesApi.create
    const [err] = await api(form.value)
    saving.value = false
    if (err) return
    ElMessage.success(isEdit.value ? 'Обновлено' : 'Создано')
    visible.value = false
    emit('saved')
  })
}

defineExpose({ open })
</script>

<template>
  <el-dialog v-model="visible" :title="isEdit ? 'Обновить тип' : 'Новый тип'" width="460px" @close="close">
    <el-form ref="formRef" label-position="top" :model="form" :rules="rules">
      <el-form-item label="Название" prop="name"><el-input v-model.trim="form.name" /></el-form-item>
      <el-form-item label="Код" prop="code"><el-input v-model.trim="form.code" placeholder="CASH_IN" /></el-form-item>
      <el-form-item label="Описание" prop="description"><el-input v-model.trim="form.description" type="textarea" :rows="2" /></el-form-item>
      <el-form-item label="Приход" prop="is_income"><el-switch v-model="form.is_income" /></el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="close">{{ $t('buttons.cancel') }}</el-button>
      <el-button type="primary" :loading="saving" @click="save">{{ $t('buttons.save') }}</el-button>
    </template>
  </el-dialog>
</template>
