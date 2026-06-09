<script lang="ts" setup>
import { ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { customersApi, getCustomerDefault, type Customer } from '@/services/customers'

const emit = defineEmits<{ (e: 'saved'): void }>()

const visible = ref(false)
const form = ref<Customer>(getCustomerDefault())
const formRef = ref<FormInstance>()
const saving = ref(false)
const isEdit = ref(false)
const lookingUp = ref(false)

const rules: FormRules = {
  first_name: [{ required: true, message: 'Имя обязательно', trigger: 'blur' }],
  last_name: [{ required: true, message: 'Фамилия обязательна', trigger: 'blur' }],
  passport_serial: [{ pattern: /^[A-Z]{2}$/i, message: 'Формат: 2 буквы', trigger: 'blur' }],
  passport_number: [{ pattern: /^\d{7}$/, message: 'Формат: 7 цифр', trigger: 'blur' }],
  passport_pinfl: [{ pattern: /^\d{14}$/, message: 'Формат: 14 цифр', trigger: 'blur' }],
  phone: [{ pattern: /^\+998\d{9}$/, message: 'Формат: +998XXXXXXXXX', trigger: 'blur' }],
}

function open(item?: Customer) {
  if (item) {
    form.value = { ...item }
    isEdit.value = true
  } else {
    form.value = getCustomerDefault()
    isEdit.value = false
  }
  visible.value = true
}

function close() {
  visible.value = false
  formRef.value?.resetFields()
}

async function lookupPassport() {
  if (!form.value.passport_serial || !form.value.passport_number || !form.value.birth_date) {
    ElMessage.warning('Заполните серию, номер и дату рождения')
    return
  }
  lookingUp.value = true
  const [err, res] = await customersApi.passportLookup(
    form.value.passport_serial,
    form.value.passport_number,
    form.value.birth_date
  )
  lookingUp.value = false
  if (err || !res) return
  Object.assign(form.value, res.data)
  ElMessage.success('Данные паспорта получены')
}

async function save() {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    const api = isEdit.value ? customersApi.update : customersApi.create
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
  <el-dialog v-model="visible" :title="isEdit ? 'Обновить клиента' : 'Новый клиент'" width="640px" @close="close">
    <el-form ref="formRef" label-position="top" :model="form" :rules="rules">
      <div class="section-title">Паспортные данные</div>
      <div class="form-grid">
        <el-form-item label="Серия" prop="passport_serial">
          <el-input v-model.trim="form.passport_serial" placeholder="AA" maxlength="2" />
        </el-form-item>
        <el-form-item label="Номер" prop="passport_number">
          <el-input v-model.trim="form.passport_number" placeholder="1234567" maxlength="7" />
        </el-form-item>
        <el-form-item label="Дата рождения" prop="birth_date">
          <el-date-picker v-model="form.birth_date" type="date" placeholder="Дата" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label=" " class="lookup-action">
          <el-button :loading="lookingUp" @click="lookupPassport">Получить</el-button>
        </el-form-item>
      </div>

      <div class="section-title">Личные данные</div>
      <div class="form-grid">
        <el-form-item label="Имя" prop="first_name">
          <el-input v-model.trim="form.first_name" />
        </el-form-item>
        <el-form-item label="Фамилия" prop="last_name">
          <el-input v-model.trim="form.last_name" />
        </el-form-item>
        <el-form-item label="Отчество" prop="middle_name">
          <el-input v-model.trim="form.middle_name" />
        </el-form-item>
        <el-form-item label="ПИНФЛ" prop="passport_pinfl">
          <el-input v-model.trim="form.passport_pinfl" maxlength="14" />
        </el-form-item>
        <el-form-item label="Телефон" prop="phone">
          <el-input v-model.trim="form.phone" placeholder="+998901234567" />
        </el-form-item>
        <el-form-item label="Пол" prop="gender">
          <el-select v-model="form.gender" placeholder="—" style="width: 100%">
            <el-option :value="1" label="Мужской" />
            <el-option :value="2" label="Женский" />
          </el-select>
        </el-form-item>
        <el-form-item label="Email" prop="email" class="full">
          <el-input v-model.trim="form.email" placeholder="customer@example.com" />
        </el-form-item>
        <el-form-item label="Адрес" prop="address" class="full">
          <el-input v-model.trim="form.address" type="textarea" :rows="2" />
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
.section-title { font-size: 12px; font-weight: 600; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.3px; margin: 12px 0 8px; }
.section-title:first-child { margin-top: 0; }
.form-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 0 16px; }
.form-grid :deep(.el-form-item.full) { grid-column: 1 / -1; }
.lookup-action :deep(.el-form-item__label) { visibility: hidden; }
</style>
