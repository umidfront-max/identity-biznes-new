<script lang="ts" setup>
import { ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import ScoringList from '../ScoringList.vue'
import { uzcardApi } from '@/services/scoring'

const listRef = ref<InstanceType<typeof ScoringList>>()
const visible = ref(false)
const form = ref({ card_number: '', expiry: '' })
const formRef = ref<FormInstance>()
const saving = ref(false)

const rules: FormRules = {
  card_number: [{ required: true, pattern: /^\d{16}$/, message: '16 цифр', trigger: 'blur' }],
  expiry: [{ required: true, pattern: /^\d{2}\/\d{2}$/, message: 'MM/YY', trigger: 'blur' }],
}

async function save() {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    const [err] = await uzcardApi.create(form.value)
    saving.value = false
    if (err) return
    ElMessage.success('Запрос отправлен')
    visible.value = false
    listRef.value?.reload()
  })
}
</script>

<template>
  <ScoringList ref="listRef" title="Uzcard карта" :fetch-list="uzcardApi.list" :remove-fn="uzcardApi.remove" single-route-name="uzcard-single" @create="visible = true" />

  <el-dialog v-model="visible" title="Запрос по Uzcard карте" width="420px">
    <el-form ref="formRef" label-position="top" :model="form" :rules="rules">
      <el-form-item label="Номер карты" prop="card_number"><el-input v-model.trim="form.card_number" maxlength="16" placeholder="8600... " /></el-form-item>
      <el-form-item label="Срок (MM/YY)" prop="expiry"><el-input v-model.trim="form.expiry" maxlength="5" placeholder="12/28" /></el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">Отмена</el-button>
      <el-button type="primary" :loading="saving" @click="save">Отправить</el-button>
    </template>
  </el-dialog>
</template>
