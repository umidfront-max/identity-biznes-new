<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { statusMap } from '@/services/scoring'

interface Props {
  title: string
  fetchOne: (id: number) => Promise<[Error | null, any]>
}

const props = defineProps<Props>()
const route = useRoute()
const router = useRouter()
const item = ref<any>({})
const loading = ref(false)

async function load() {
  const id = Number(route.params.id); if (!id) return
  loading.value = true
  const [err, res] = await props.fetchOne(id)
  loading.value = false
  if (err || !res) return
  item.value = res.data
}

onMounted(load)

const fmt = (v: any): string => {
  if (v == null) return '—'
  if (typeof v === 'number' && Math.abs(v) >= 1000) return new Intl.NumberFormat('ru-RU').format(v)
  if (typeof v === 'boolean') return v ? 'Да' : 'Нет'
  return String(v)
}

const labelize = (k: string): string => {
  const map: Record<string, string> = {
    serial: 'Серия', number: 'Номер', card_number: 'Номер карты', expiry: 'Срок',
    pinfl: 'ПИНФЛ', birth_date: 'Дата рождения', phone: 'Телефон',
    score: 'Скоринг балл', bad_debts: 'Просрочки', loans_count: 'Кол-во кредитов',
    total: 'Итого', total_income: 'Общий доход', total_paid: 'Уплачено',
    type: 'Тип', amount: 'Сумма', period: 'Период', year: 'Год',
    month: 'Месяц', case: 'Дело', status: 'Статус', date: 'Дата',
  }
  return map[k] || k.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
}

const requestEntries = computed(() => Object.entries(item.value.request || {}).map(([k, v]) => ({ key: k, label: labelize(k), value: v })))

const responseSummary = computed(() => {
  const r = item.value.response || {}
  const entries: { key: string; label: string; value: any }[] = []
  Object.entries(r).forEach(([k, v]) => {
    if (typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean') {
      entries.push({ key: k, label: labelize(k), value: v })
    }
  })
  return entries
})

const responseTables = computed(() => {
  const r = item.value.response || {}
  const tables: { key: string; label: string; rows: any[]; columns: string[] }[] = []
  Object.entries(r).forEach(([k, v]) => {
    if (Array.isArray(v) && v.length && typeof v[0] === 'object' && v[0] !== null) {
      const columns = Object.keys(v[0])
      tables.push({ key: k, label: labelize(k), rows: v, columns })
    }
  })
  return tables
})
</script>

<template>
  <div class="page" v-loading="loading">
    <div class="page-header">
      <button class="back-btn" @click="router.back()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg></button>
      <h1>{{ title }} #{{ item.id }}</h1>
      <span class="status-chip" :style="{ background: (statusMap[item.status]?.color || '#999') + '20', color: statusMap[item.status]?.color || '#999' }">
        {{ statusMap[item.status]?.label || item.status }}
      </span>
    </div>

    <!-- Request -->
    <div class="card">
      <h3>Параметры запроса</h3>
      <div v-if="requestEntries.length" class="field-grid">
        <div v-for="e in requestEntries" :key="e.key" class="field">
          <label>{{ e.label }}</label>
          <p>{{ fmt(e.value) }}</p>
        </div>
      </div>
      <p v-else class="empty">Нет данных</p>
    </div>

    <!-- Response summary -->
    <div v-if="responseSummary.length" class="card">
      <h3>Сводка</h3>
      <div class="metrics">
        <div v-for="e in responseSummary" :key="e.key" class="metric">
          <label>{{ e.label }}</label>
          <p>{{ fmt(e.value) }}</p>
        </div>
      </div>
    </div>

    <!-- Response tables -->
    <div v-for="t in responseTables" :key="t.key" class="card">
      <h3>{{ t.label }}</h3>
      <el-table :data="t.rows" stripe size="small">
        <el-table-column v-for="col in t.columns" :key="col" :prop="col" :label="labelize(col)">
          <template #default="{ row }">{{ fmt(row[col]) }}</template>
        </el-table-column>
      </el-table>
    </div>

    <!-- Raw JSON fallback (collapsed) -->
    <details class="card">
      <summary>Сырой ответ (JSON)</summary>
      <pre class="json">{{ JSON.stringify(item.response, null, 2) }}</pre>
    </details>
  </div>
</template>

<style lang="scss" scoped>
.page { padding: 24px; }
.page-header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
.back-btn { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); color: var(--color-text); cursor: pointer; }
.back-btn:hover { background: var(--color-surface-2); color: var(--color-primary); }
.back-btn svg { width: 18px; height: 18px; }
.page-header h1 { margin: 0; font-size: 22px; font-weight: 600; color: var(--color-text); letter-spacing: -0.3px; flex: 1; }
.status-chip { display: inline-block; padding: 4px 10px; font-size: 11px; font-weight: 600; border-radius: var(--radius-sm); text-transform: uppercase; letter-spacing: 0.3px; }

.card { padding: 20px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); margin-bottom: 16px; }
.card h3 { margin: 0 0 16px; font-size: 13px; font-weight: 600; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.3px; }

.field-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px 24px; }
.field { display: flex; flex-direction: column; gap: 4px; }
.field label { font-size: 11px; font-weight: 600; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.3px; }
.field p { margin: 0; font-size: 14px; color: var(--color-text); font-weight: 500; }

.metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; }
.metric { padding: 14px 16px; background: var(--color-primary-soft); border-radius: var(--radius); }
.metric label { display: block; font-size: 11px; font-weight: 600; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.3px; margin-bottom: 4px; }
.metric p { margin: 0; font-size: 18px; font-weight: 700; color: var(--color-primary); }

.empty { margin: 0; color: var(--color-text-muted); font-size: 13px; }

details.card summary { cursor: pointer; font-size: 12px; font-weight: 600; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.3px; }
.json { margin: 12px 0 0; padding: 12px; background: var(--color-bg); border-radius: var(--radius); font-family: 'Courier New', monospace; font-size: 12px; line-height: 1.5; color: var(--color-text); overflow: auto; max-height: 400px; }

@media (max-width: 720px) {
  .field-grid { grid-template-columns: 1fr 1fr; }
}
</style>
