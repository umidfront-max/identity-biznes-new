<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { customersApi, type Customer } from '@/services/customers'
import { tariffsApi, type Tariff } from '@/services/tariffs'
import { installmentsApi, getInstallmentDefault, type Installment } from '@/services/installments'

const router = useRouter()
const form = ref<Installment>(getInstallmentDefault())
const formRef = ref<FormInstance>()
const saving = ref(false)
const customers = ref<Customer[]>([])
const tariffs = ref<Tariff[]>([])
const fmt = (v: number) => new Intl.NumberFormat('ru-RU').format(v)

const rules: FormRules = {
  customer_id: [{ required: true, type: 'number', min: 1, message: 'Клиент обязателен', trigger: 'change' }],
  tariff_id: [{ required: true, type: 'number', min: 1, message: 'Тариф обязателен', trigger: 'change' }],
  amount: [{ required: true, type: 'number', min: 1, message: 'Сумма обязательна', trigger: 'change' }],
  term: [{ required: true, type: 'number', min: 1, message: 'Срок обязателен', trigger: 'change' }],
}

async function loadDeps() {
  const [c, t] = await Promise.all([customersApi.list({ page: 1, per_page: 100 }), tariffsApi.list({ page: 1, per_page: 100 })])
  if (c[1]) customers.value = c[1].data
  if (t[1]) tariffs.value = t[1].data
}

async function save() {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    const [err, res] = await installmentsApi.create(form.value)
    saving.value = false
    if (err || !res) return
    ElMessage.success('Рассрочка создана')
    router.replace({ name: 'installment-single', params: { id: res.data.id } })
  })
}

onMounted(loadDeps)
</script>

<template>
  <div class="page">
    <div class="page-header">
      <button class="back-btn" @click="router.back()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg></button>
      <h1>Новая рассрочка</h1>
    </div>

    <div class="form-card">
      <el-form ref="formRef" label-position="top" :model="form" :rules="rules">
        <div class="form-grid">
          <el-form-item label="Клиент" prop="customer_id">
            <el-select v-model="form.customer_id" filterable placeholder="Выберите клиента" style="width: 100%">
              <el-option v-for="c in customers" :key="c.id" :value="c.id" :label="`${c.last_name} ${c.first_name}`" />
            </el-select>
          </el-form-item>
          <el-form-item label="Тариф" prop="tariff_id">
            <el-select v-model="form.tariff_id" placeholder="Выберите тариф" style="width: 100%">
              <el-option v-for="t in tariffs" :key="t.id" :value="t.id" :label="`${t.name} — ${t.interest_rate}%`" />
            </el-select>
          </el-form-item>
          <el-form-item label="Сумма (сум)" prop="amount">
            <el-input-number v-model="form.amount" :min="100000" :step="100000" style="width: 100%" />
          </el-form-item>
          <el-form-item label="Первонач. взнос" prop="initial_payment">
            <el-input-number v-model="form.initial_payment" :min="0" :step="100000" style="width: 100%" />
          </el-form-item>
          <el-form-item label="Срок (мес)" prop="term">
            <el-input-number v-model="form.term" :min="1" :max="60" style="width: 100%" />
          </el-form-item>
        </div>

        <div class="actions">
          <el-button @click="router.back()">{{ $t('buttons.cancel') }}</el-button>
          <el-button type="primary" :loading="saving" @click="save">Создать</el-button>
        </div>
      </el-form>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.page { padding: 24px; }
.page-header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
.back-btn { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); color: var(--color-text); cursor: pointer; }
.back-btn:hover { background: var(--color-surface-2); color: var(--color-primary); }
.back-btn svg { width: 18px; height: 18px; }
.page-header h1 { margin: 0; font-size: 22px; font-weight: 600; color: var(--color-text); letter-spacing: -0.3px; }
.form-card { max-width: 720px; padding: 24px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; }
.actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px; }
</style>
