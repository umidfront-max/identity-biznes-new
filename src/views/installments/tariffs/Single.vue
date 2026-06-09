<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { tariffsApi, getTariffDefault, type Tariff } from '@/services/tariffs'

const route = useRoute()
const router = useRouter()
const tariff = ref<Tariff>(getTariffDefault())
const loading = ref(false)
const fmt = (v: number) => new Intl.NumberFormat('ru-RU').format(v)

async function load() {
  const id = Number(route.params.id); if (!id) return
  loading.value = true
  const [err, res] = await tariffsApi.get(id)
  loading.value = false
  if (err || !res) return
  tariff.value = res.data
}

onMounted(load)
</script>

<template>
  <div class="page" v-loading="loading">
    <div class="page-header">
      <button class="back-btn" @click="router.back()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg></button>
      <h1>{{ tariff.name }}</h1>
    </div>
    <div class="card">
      <div class="field-grid">
        <div class="field"><label>Мин. сумма</label><p>{{ fmt(tariff.min_amount) }} сум</p></div>
        <div class="field"><label>Макс. сумма</label><p>{{ fmt(tariff.max_amount) }} сум</p></div>
        <div class="field"><label>Срок</label><p>{{ tariff.min_term }}–{{ tariff.max_term }} мес</p></div>
        <div class="field"><label>Ставка</label><p>{{ tariff.interest_rate }}%</p></div>
        <div class="field"><label>Первонач. взнос</label><p>{{ tariff.initial_payment_percent || 0 }}%</p></div>
        <div class="field full"><label>Описание</label><p>{{ tariff.description || '—' }}</p></div>
      </div>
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
.card { padding: 24px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }
.field-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px 24px; }
.field.full { grid-column: 1 / -1; }
.field { display: flex; flex-direction: column; gap: 4px; }
.field label { font-size: 11px; font-weight: 600; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.3px; }
.field p { margin: 0; font-size: 14px; color: var(--color-text); }
</style>
