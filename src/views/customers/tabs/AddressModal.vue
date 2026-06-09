<script lang="ts" setup>
import { ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { customerAddressApi, getAddressDefault, type CustomerAddress } from '@/services/customers'

const props = defineProps<{ customerId: number }>()
const emit = defineEmits<{ (e: 'saved'): void }>()

const visible = ref(false)
const form = ref<CustomerAddress>(getAddressDefault())
const formRef = ref<FormInstance>()
const saving = ref(false)
const isEdit = ref(false)

const rules: FormRules = {
  address: [{ required: true, message: 'Адрес обязателен', trigger: 'blur' }],
  region_id: [{ required: true, message: 'Регион обязателен', trigger: 'change' }],
  district_id: [{ required: true, message: 'Район обязателен', trigger: 'change' }],
}

function open(item?: CustomerAddress) {
  if (item) {
    form.value = { ...item }
    isEdit.value = true
  } else {
    form.value = { ...getAddressDefault(), customer_id: props.customerId }
    isEdit.value = false
  }
  visible.value = true
}

function close() { visible.value = false; formRef.value?.resetFields() }

async function save() {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    const api = isEdit.value ? customerAddressApi.update : customerAddressApi.create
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
  <el-dialog v-model="visible" :title="isEdit ? 'Обновить адрес' : 'Новый адрес'" width="500px" @close="close">
    <el-form ref="formRef" label-position="top" :model="form" :rules="rules">
      <el-form-item label="Тип" prop="type">
        <el-select v-model="form.type" style="width: 100%">
          <el-option value="home" label="Домашний" />
          <el-option value="work" label="Рабочий" />
          <el-option value="other" label="Другой" />
        </el-select>
      </el-form-item>
      <el-form-item label="Регион ID" prop="region_id">
        <el-input-number v-model="form.region_id" :min="1" style="width: 100%" />
      </el-form-item>
      <el-form-item label="Район ID" prop="district_id">
        <el-input-number v-model="form.district_id" :min="1" style="width: 100%" />
      </el-form-item>
      <el-form-item label="Адрес" prop="address">
        <el-input v-model.trim="form.address" type="textarea" :rows="2" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="close">{{ $t('buttons.cancel') }}</el-button>
      <el-button type="primary" :loading="saving" @click="save">{{ $t('buttons.save') }}</el-button>
    </template>
  </el-dialog>
</template>
