<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { tariffsApi, type Tariff } from '@/services/tariffs'
import { calculatorApi, type CalculatorResult } from '@/services/installments'

const tariffs = ref<Tariff[]>([])
const form = ref({ tariff_id: 0, amount: 5000000, term: 12, initial_payment: 0 })
const loading = ref(false)
const result = ref<CalculatorResult | null>(null)

const fmt = (v: number) => new Intl.NumberFormat('ru-RU').format(Math.round(v))

async function loadTariffs() {
  const [err, res] = await tariffsApi.list({ page: 1, per_page: 100 })
  if (err || !res) return
  tariffs.value = res.data
  if (res.data.length && !form.value.tariff_id) form.value.tariff_id = res.data[0].id
}

async function calculate() {
  if (!form.value.tariff_id) { ElMessage.warning('Выберите тариф'); return }
  loading.value = true
  const [err, res] = await calculatorApi.calculate(form.value)
  loading.value = false
  if (err || !res) return
  result.value = res.data
}

onMounted(loadTariffs)
</script>

<template>
  <div class="page">
    <div class="page-header"><h1>Калькулятор рассрочки</h1></div>

    <div class="calculator">
      <div class="card form-card">
        <h3>Параметры</h3>
        <el-form label-position="top">
          <el-form-item label="Тариф">
            <el-select v-model="form.tariff_id" style="width: 100%">
              <el-option v-for="t in tariffs" :key="t.id" :value="t.id" :label="t.name" />
            </el-select>
          </el-form-item>
          <el-form-item label="Сумма (сум)">
            <el-input-number v-model="form.amount" :min="100000" :step="100000" style="width: 100%" />
          </el-form-item>
          <el-form-item label="Срок (мес)">
            <el-input-number v-model="form.term" :min="1" :max="60" style="width: 100%" />
          </el-form-item>
          <el-form-item label="Первонач. взнос">
            <el-input-number v-model="form.initial_payment" :min="0" :step="100000" style="width: 100%" />
          </el-form-item>
          <el-button type="primary" :loading="loading" style="width: 100%; height: 40px" @click="calculate">Рассчитать</el-button>
        </el-form>
      </div>

      <div class="card result-card" v-if="result">
        <h3>Результат</h3>
        <div class="summary">
          <div class="metric"><label>Ежемесячно</label><p>{{ fmt(result.monthly_payment) }} сум</p></div>
          <div class="metric"><label>Итого</label><p>{{ fmt(result.total_amount) }} сум</p></div>
          <div class="metric"><label>Переплата</label><p>{{ fmt(result.total_interest) }} сум</p></div>
        </div>

        <h4>График платежей</h4>
        <el-table :data="result.schedule" size="small" max-height="320">
          <el-table-column label="Месяц" prop="month" width="80" align="center" />
          <el-table-column label="Платёж" prop="payment" align="right" :formatter="(r: any) => fmt(r.payment)" />
          <el-table-column label="Основной" prop="principal" align="right" :formatter="(r: any) => fmt(r.principal)" />
          <el-table-column label="Проценты" prop="interest" align="right" :formatter="(r: any) => fmt(r.interest)" />
          <el-table-column label="Остаток" prop="remaining" align="right" :formatter="(r: any) => fmt(r.remaining)" />
        </el-table>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.page { padding: 24px; }
.page-header { margin-bottom: 20px; }
.page-header h1 { margin: 0; font-size: 22px; font-weight: 600; color: var(--color-text); letter-spacing: -0.3px; }
.calculator { display: grid; grid-template-columns: 360px 1fr; gap: 20px; }
.card { padding: 20px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }
.card h3 { margin: 0 0 16px; font-size: 15px; font-weight: 600; color: var(--color-text); }
.card h4 { margin: 20px 0 12px; font-size: 13px; font-weight: 600; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.3px; }
.summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.metric { padding: 16px; background: var(--color-primary-soft); border-radius: var(--radius); }
.metric label { display: block; font-size: 11px; font-weight: 600; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 6px; }
.metric p { margin: 0; font-size: 18px; font-weight: 700; color: var(--color-primary); }
@media (max-width: 900px) { .calculator { grid-template-columns: 1fr; } }
</style>
