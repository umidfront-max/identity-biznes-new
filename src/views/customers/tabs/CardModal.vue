<script lang="ts" setup>
import { ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { customerCardApi, getCardDefault, type CustomerCard } from '@/services/customers'

const props = defineProps<{ customerId: number }>()
const emit = defineEmits<{ (e: 'saved'): void }>()

const visible = ref(false)
const form = ref<CustomerCard>(getCardDefault())
const formRef = ref<FormInstance>()
const saving = ref(false)
const isEdit = ref(false)

const rules: FormRules = {
  number: [
    { required: true, message: 'Номер обязателен', trigger: 'blur' },
    { pattern: /^\d{16}$/, message: 'Формат: 16 цифр', trigger: 'blur' },
  ],
  type: [{ required: true, message: 'Тип обязателен', trigger: 'change' }],
}

function open(item?: CustomerCard) {
  if (item) {
    form.value = { ...item }
    isEdit.value = true
  } else {
    form.value = { ...getCardDefault(), customer_id: props.customerId }
    isEdit.value = false
  }
  visible.value = true
}

function close() { visible.value = false; formRef.value?.resetFields() }

async function save() {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    const api = isEdit.value ? customerCardApi.update : customerCardApi.create
    const [err] = await api(props.customerId, form.value)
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
  <el-dialog v-model="visible" :title="isEdit ? 'Обновить карту' : 'Новая карта'" width="460px" @close="close">
    <el-form ref="formRef" label-position="top" :model="form" :rules="rules">
      <el-form-item label="Тип" prop="type">
        <el-select v-model="form.type" style="width: 100%">
          <el-option value="humo" label="Humo" />
          <el-option value="uzcard" label="Uzcard" />
          <el-option value="visa" label="Visa" />
        </el-select>
      </el-form-item>
      <el-form-item label="Номер карты" prop="number">
        <el-input v-model.trim="form.number" placeholder="1234567812345678" maxlength="16" />
      </el-form-item>
      <el-form-item label="Держатель" prop="holder_name">
        <el-input v-model.trim="form.holder_name" placeholder="JOHN DOE" />
      </el-form-item>
      <el-form-item label="Срок (MM/YY)" prop="expiry">
        <el-input v-model.trim="form.expiry" placeholder="12/28" maxlength="5" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="close">{{ $t('buttons.cancel') }}</el-button>
      <el-button type="primary" :loading="saving" @click="save">{{ $t('buttons.save') }}</el-button>
    </template>
  </el-dialog>
</template>
