<script lang="ts" setup>
import { ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { tariffsApi, getTariffDefault, type Tariff } from '@/services/tariffs'

const emit = defineEmits<{ (e: 'saved'): void }>()

const visible = ref(false)
const form = ref<Tariff>(getTariffDefault())
const formRef = ref<FormInstance>()
const saving = ref(false)
const isEdit = ref(false)

const rules: FormRules = {
  name: [{ required: true, message: 'Название обязательно', trigger: 'blur' }],
  min_amount: [{ required: true, type: 'number', message: 'Мин. сумма обязательна', trigger: 'change' }],
  max_amount: [{ required: true, type: 'number', message: 'Макс. сумма обязательна', trigger: 'change' }],
  interest_rate: [{ required: true, type: 'number', message: 'Ставка обязательна', trigger: 'change' }],
}

function open(item?: Tariff) {
  if (item) { form.value = { ...item }; isEdit.value = true }
  else { form.value = getTariffDefault(); isEdit.value = false }
  visible.value = true
}

function close() { visible.value = false; formRef.value?.resetFields() }

async function save() {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    const api = isEdit.value ? tariffsApi.update : tariffsApi.create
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
  <el-dialog v-model="visible" :title="isEdit ? 'Обновить тариф' : 'Новый тариф'" width="560px" @close="close">
    <el-form ref="formRef" label-position="top" :model="form" :rules="rules">
      <el-form-item label="Название" prop="name"><el-input v-model.trim="form.name" placeholder="Standart" /></el-form-item>
      <el-form-item label="Описание" prop="description"><el-input v-model.trim="form.description" type="textarea" :rows="2" /></el-form-item>
      <div class="grid">
        <el-form-item label="Мин. сумма" prop="min_amount"><el-input-number v-model="form.min_amount" :min="0" :step="100000" style="width: 100%" /></el-form-item>
        <el-form-item label="Макс. сумма" prop="max_amount"><el-input-number v-model="form.max_amount" :min="0" :step="100000" style="width: 100%" /></el-form-item>
        <el-form-item label="Мин. срок (мес)" prop="min_term"><el-input-number v-model="form.min_term" :min="1" :max="60" style="width: 100%" /></el-form-item>
        <el-form-item label="Макс. срок (мес)" prop="max_term"><el-input-number v-model="form.max_term" :min="1" :max="60" style="width: 100%" /></el-form-item>
        <el-form-item label="Ставка (%)" prop="interest_rate"><el-input-number v-model="form.interest_rate" :min="0" :max="200" :step="0.1" style="width: 100%" /></el-form-item>
        <el-form-item label="Первонач. взнос (%)" prop="initial_payment_percent"><el-input-number v-model="form.initial_payment_percent" :min="0" :max="100" style="width: 100%" /></el-form-item>
      </div>
    </el-form>
    <template #footer>
      <el-button @click="close">{{ $t('buttons.cancel') }}</el-button>
      <el-button type="primary" :loading="saving" @click="save">{{ $t('buttons.save') }}</el-button>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; }</style>
