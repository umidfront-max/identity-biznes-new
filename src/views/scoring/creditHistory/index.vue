<script lang="ts" setup>
import { ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import ScoringList from '../ScoringList.vue'
import { creditHistoryApi } from '@/services/scoring'

const listRef = ref<InstanceType<typeof ScoringList>>()
const visible = ref(false)
const form = ref({ serial: '', number: '', birth_date: '' })
const formRef = ref<FormInstance>()
const saving = ref(false)

const rules: FormRules = {
  serial: [{ required: true, pattern: /^[A-Z]{2}$/i, message: '2 буквы', trigger: 'blur' }],
  number: [{ required: true, pattern: /^\d{7}$/, message: '7 цифр', trigger: 'blur' }],
  birth_date: [{ required: true, message: 'Дата обязательна', trigger: 'change' }],
}

async function save() {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    const [err] = await creditHistoryApi.create(form.value)
    saving.value = false
    if (err) return
    ElMessage.success('Запрос отправлен')
    visible.value = false
    listRef.value?.reload()
  })
}
</script>

<template>
  <ScoringList
    ref="listRef"
    title="Кредитная история"
    :fetch-list="creditHistoryApi.list"
    :remove-fn="creditHistoryApi.remove"
    single-route-name="credit-history-single"
    @create="visible = true"
  />

  <el-dialog v-model="visible" title="Запрос кредитной истории" width="460px">
    <el-form ref="formRef" label-position="top" :model="form" :rules="rules">
      <el-form-item label="Серия паспорта" prop="serial"><el-input v-model.trim="form.serial" maxlength="2" placeholder="AA" /></el-form-item>
      <el-form-item label="Номер паспорта" prop="number"><el-input v-model.trim="form.number" maxlength="7" /></el-form-item>
      <el-form-item label="Дата рождения" prop="birth_date"><el-date-picker v-model="form.birth_date" type="date" value-format="YYYY-MM-DD" style="width: 100%" /></el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">Отмена</el-button>
      <el-button type="primary" :loading="saving" @click="save">Отправить</el-button>
    </template>
  </el-dialog>
</template>
