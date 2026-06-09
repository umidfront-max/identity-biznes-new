<script lang="ts" setup>
import { ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { usersApi, getUserDefault, type User } from '@/services/users'

const emit = defineEmits<{ (e: 'saved'): void }>()

const visible = ref(false)
const form = ref<User>(getUserDefault())
const formRef = ref<FormInstance>()
const saving = ref(false)
const isEdit = ref(false)

const rules: FormRules = {
  username: [{ required: true, message: 'Username обязателен', trigger: 'blur' }],
  first_name: [{ required: true, message: 'Имя обязательно', trigger: 'blur' }],
  last_name: [{ required: true, message: 'Фамилия обязательна', trigger: 'blur' }],
  phone: [{ pattern: /^\+998\d{9}$/, message: 'Формат: +998XXXXXXXXX', trigger: 'blur' }],
}

function open(item?: User) {
  if (item) {
    form.value = { ...item }
    isEdit.value = true
  } else {
    form.value = getUserDefault()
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
    const api = isEdit.value ? usersApi.update : usersApi.create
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
  <el-dialog v-model="visible" :title="isEdit ? 'Обновить пользователя' : 'Новый пользователь'" width="520px" @close="close">
    <el-form ref="formRef" label-position="top" :model="form" :rules="rules">
      <div class="form-grid">
        <el-form-item label="Username" prop="username">
          <el-input v-model.trim="form.username" placeholder="admin" />
        </el-form-item>
        <el-form-item label="Телефон" prop="phone">
          <el-input v-model.trim="form.phone" placeholder="+998901234567" />
        </el-form-item>
        <el-form-item label="Имя" prop="first_name">
          <el-input v-model.trim="form.first_name" />
        </el-form-item>
        <el-form-item label="Фамилия" prop="last_name">
          <el-input v-model.trim="form.last_name" />
        </el-form-item>
        <el-form-item label="Email" prop="email" class="full">
          <el-input v-model.trim="form.email" placeholder="user@example.com" />
        </el-form-item>
      </div>
    </el-form>
    <template #footer>
      <el-button @click="close">{{ $t('buttons.cancel') }}</el-button>
      <el-button type="primary" :loading="saving" @click="save">{{ $t('buttons.save') }}</el-button>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; }
.form-grid :deep(.el-form-item.full) { grid-column: 1 / -1; }
</style>
