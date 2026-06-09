<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { profileApi } from '@/services/profile'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const form = ref({ first_name: '', last_name: '', phone: '', email: '' })
const formRef = ref<FormInstance>()
const saving = ref(false)

const rules: FormRules = {
  first_name: [{ required: true, message: 'Имя обязательно', trigger: 'blur' }],
  last_name: [{ required: true, message: 'Фамилия обязательна', trigger: 'blur' }],
  phone: [{ pattern: /^\+998\d{9}$/, message: 'Формат: +998XXXXXXXXX', trigger: 'blur' }],
}

async function load() {
  const [err, res] = await profileApi.me()
  if (err || !res) {
    if (auth.user) form.value = { ...form.value, ...auth.user }
    return
  }
  Object.assign(form.value, res.data)
}

async function save() {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    const [err] = await profileApi.update(form.value)
    saving.value = false
    if (err) return
    ElMessage.success('Сохранено')
    if (auth.user) auth.setSession(auth.token, { ...auth.user, ...form.value })
  })
}

onMounted(load)
</script>

<template>
  <div class="tab">
    <el-form ref="formRef" label-position="top" :model="form" :rules="rules" style="max-width: 520px">
      <div class="grid">
        <el-form-item label="Имя" prop="first_name"><el-input v-model.trim="form.first_name" /></el-form-item>
        <el-form-item label="Фамилия" prop="last_name"><el-input v-model.trim="form.last_name" /></el-form-item>
      </div>
      <el-form-item label="Телефон" prop="phone"><el-input v-model.trim="form.phone" placeholder="+998..." /></el-form-item>
      <el-form-item label="Email" prop="email"><el-input v-model.trim="form.email" /></el-form-item>
      <el-button type="primary" :loading="saving" @click="save">{{ $t('buttons.save') }}</el-button>
    </el-form>
  </div>
</template>

<style lang="scss" scoped>
.tab { padding: 24px 0; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; }
</style>
