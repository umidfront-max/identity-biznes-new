<script lang="ts" setup>
import { ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { customerPhoneApi, getPhoneDefault, type CustomerPhone } from '@/services/customers'

const props = defineProps<{ customerId: number }>()
const emit = defineEmits<{ (e: 'saved'): void }>()

const visible = ref(false)
const form = ref<CustomerPhone>(getPhoneDefault())
const formRef = ref<FormInstance>()
const saving = ref(false)
const isEdit = ref(false)

const rules: FormRules = {
  phone: [
    { required: true, message: 'Телефон обязателен', trigger: 'blur' },
    { pattern: /^\+998\d{9}$/, message: 'Формат: +998XXXXXXXXX', trigger: 'blur' },
  ],
}

function open(item?: CustomerPhone) {
  if (item) {
    form.value = { ...item }
    isEdit.value = true
  } else {
    form.value = { ...getPhoneDefault(), customer_id: props.customerId }
    isEdit.value = false
  }
  visible.value = true
}

function close() { visible.value = false; formRef.value?.resetFields() }

async function save() {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    const api = isEdit.value ? customerPhoneApi.update : customerPhoneApi.create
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
  <el-dialog v-model="visible" :title="isEdit ? 'Обновить телефон' : 'Новый телефон'" width="420px" @close="close">
    <el-form ref="formRef" label-position="top" :model="form" :rules="rules">
      <el-form-item label="Тип" prop="type">
        <el-select v-model="form.type" style="width: 100%">
          <el-option value="main" label="Основной" />
          <el-option value="extra" label="Дополнительный" />
          <el-option value="work" label="Рабочий" />
        </el-select>
      </el-form-item>
      <el-form-item label="Телефон" prop="phone">
        <el-input v-model.trim="form.phone" placeholder="+998901234567" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="close">{{ $t('buttons.cancel') }}</el-button>
      <el-button type="primary" :loading="saving" @click="save">{{ $t('buttons.save') }}</el-button>
    </template>
  </el-dialog>
</template>
