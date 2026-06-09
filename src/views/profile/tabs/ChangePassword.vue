<script lang="ts" setup>
import { ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { profileApi } from '@/services/profile'

const form = ref({ old_password: '', new_password: '', confirm_password: '' })
const formRef = ref<FormInstance>()
const saving = ref(false)

const rules: FormRules = {
  old_password: [{ required: true, message: 'Текущий пароль обязателен', trigger: 'blur' }],
  new_password: [
    { required: true, message: 'Новый пароль обязателен', trigger: 'blur' },
    { min: 6, message: 'Минимум 6 символов', trigger: 'blur' },
  ],
  confirm_password: [
    { required: true, message: 'Подтверждение обязательно', trigger: 'blur' },
    {
      validator: (_rule, value, cb) => {
        if (value !== form.value.new_password) cb(new Error('Пароли не совпадают'))
        else cb()
      },
      trigger: 'blur',
    },
  ],
}

async function save() {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    const [err] = await profileApi.changePassword(form.value)
    saving.value = false
    if (err) return
    ElMessage.success('Пароль изменён')
    formRef.value?.resetFields()
  })
}
</script>

<template>
  <div class="tab">
    <el-form ref="formRef" label-position="top" :model="form" :rules="rules" style="max-width: 420px">
      <el-form-item label="Текущий пароль" prop="old_password">
        <el-input v-model="form.old_password" type="password" show-password />
      </el-form-item>
      <el-form-item label="Новый пароль" prop="new_password">
        <el-input v-model="form.new_password" type="password" show-password />
      </el-form-item>
      <el-form-item label="Подтвердите пароль" prop="confirm_password">
        <el-input v-model="form.confirm_password" type="password" show-password />
      </el-form-item>
      <el-button type="primary" :loading="saving" @click="save">Сменить пароль</el-button>
    </el-form>
  </div>
</template>

<style lang="scss" scoped>
.tab { padding: 24px 0; }
</style>
