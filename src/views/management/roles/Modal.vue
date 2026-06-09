<script lang="ts" setup>
import { ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { rolesApi, getRoleDefault, type Role } from '@/services/roles'

const emit = defineEmits<{ (e: 'saved'): void }>()

const visible = ref(false)
const form = ref<Role>(getRoleDefault())
const formRef = ref<FormInstance>()
const saving = ref(false)
const isEdit = ref(false)

const rules: FormRules = {
  name: [{ required: true, message: 'Название обязательно', trigger: 'blur' }],
}

function open(item?: Role) {
  if (item) {
    form.value = { ...item }
    isEdit.value = true
  } else {
    form.value = getRoleDefault()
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
    const api = isEdit.value ? rolesApi.update : rolesApi.create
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
  <el-dialog v-model="visible" :title="isEdit ? 'Обновить роль' : 'Новая роль'" width="460px" @close="close">
    <el-form ref="formRef" label-position="top" :model="form" :rules="rules">
      <el-form-item label="Название" prop="name">
        <el-input v-model.trim="form.name" placeholder="Admin" />
      </el-form-item>
      <el-form-item label="Описание" prop="description">
        <el-input v-model.trim="form.description" type="textarea" :rows="3" placeholder="Описание роли" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="close">{{ $t('buttons.cancel') }}</el-button>
      <el-button type="primary" :loading="saving" @click="save">{{ $t('buttons.save') }}</el-button>
    </template>
  </el-dialog>
</template>
