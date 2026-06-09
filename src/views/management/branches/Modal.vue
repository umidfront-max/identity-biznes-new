<script lang="ts" setup>
import { ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { branchesApi, getBranchDefault, type Branch } from '@/services/branches'

const emit = defineEmits<{ (e: 'saved'): void }>()

const visible = ref(false)
const form = ref<Branch>(getBranchDefault())
const formRef = ref<FormInstance>()
const saving = ref(false)
const isEdit = ref(false)

const rules: FormRules = {
  name: [{ required: true, message: 'Имя обязательно', trigger: 'blur' }],
  address: [{ required: true, message: 'Адрес обязателен', trigger: 'blur' }],
  inn: [
    { required: true, message: 'ИНН обязателен', trigger: 'blur' },
    { pattern: /^\d{9,12}$/, message: '9-12 цифр', trigger: 'blur' },
  ],
}

function open(item?: Branch) {
  if (item) {
    form.value = { ...item }
    isEdit.value = true
  } else {
    form.value = getBranchDefault()
    isEdit.value = false
  }
  visible.value = true
}

function close() {
  visible.value = false
  formRef.value?.resetFields()
}

async function save() {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    const api = isEdit.value ? branchesApi.update : branchesApi.create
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
  <el-dialog v-model="visible" :title="isEdit ? 'Обновить филиал' : 'Новый филиал'" width="480px" @close="close">
    <el-form ref="formRef" label-position="top" :model="form" :rules="rules">
      <el-form-item label="Имя" prop="name">
        <el-input v-model.trim="form.name" placeholder="Bosh ofis" />
      </el-form-item>
      <el-form-item label="Адрес" prop="address">
        <el-input v-model.trim="form.address" type="textarea" :rows="2" placeholder="Toshkent sh., Amir Temur ko'chasi, 1" />
      </el-form-item>
      <el-form-item label="ИНН" prop="inn">
        <el-input v-model.trim="form.inn" placeholder="123456789" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="close">{{ $t('buttons.cancel') }}</el-button>
      <el-button type="primary" :loading="saving" @click="save">{{ $t('buttons.save') }}</el-button>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
:deep(.el-dialog__body) {
  padding-top: 8px;
}
</style>
