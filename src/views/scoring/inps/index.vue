<script lang="ts" setup>
import { ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import ScoringList from '../ScoringList.vue'
import { inpsApi } from '@/services/scoring'

const listRef = ref<InstanceType<typeof ScoringList>>()
const visible = ref(false)
const form = ref({ pinfl: '' })
const formRef = ref<FormInstance>()
const saving = ref(false)

const rules: FormRules = {
  pinfl: [{ required: true, pattern: /^\d{14}$/, message: '14 цифр', trigger: 'blur' }],
}

async function save() {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    const [err] = await inpsApi.create(form.value)
    saving.value = false
    if (err) return
    ElMessage.success('Запрос отправлен')
    visible.value = false
    listRef.value?.reload()
  })
}
</script>

<template>
  <ScoringList ref="listRef" title="ИНПС история" :fetch-list="inpsApi.list" :remove-fn="inpsApi.remove" single-route-name="inps-single" @create="visible = true" />

  <el-dialog v-model="visible" title="Запрос истории ИНПС" width="420px">
    <el-form ref="formRef" label-position="top" :model="form" :rules="rules">
      <el-form-item label="ПИНФЛ" prop="pinfl"><el-input v-model.trim="form.pinfl" maxlength="14" /></el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">Отмена</el-button>
      <el-button type="primary" :loading="saving" @click="save">Отправить</el-button>
    </template>
  </el-dialog>
</template>
