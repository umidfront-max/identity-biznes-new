<script lang="ts" setup>
import type { Installment } from '@/services/installments'
defineProps<{ installment: Installment }>()
const fmt = (v?: number) => new Intl.NumberFormat('ru-RU').format(v || 0)
</script>

<template>
  <div class="tab">
    <div class="field-grid">
      <div class="field"><label>Клиент</label><p>{{ installment.customer_name || '—' }}</p></div>
      <div class="field"><label>Тариф</label><p>{{ installment.tariff_name || '—' }}</p></div>
      <div class="field"><label>Сумма</label><p>{{ fmt(installment.amount) }} сум</p></div>
      <div class="field"><label>Первонач. взнос</label><p>{{ fmt(installment.initial_payment) }} сум</p></div>
      <div class="field"><label>Срок</label><p>{{ installment.term }} мес</p></div>
      <div class="field"><label>Ежемесячно</label><p>{{ fmt(installment.monthly_payment) }} сум</p></div>
      <div class="field"><label>Итого</label><p>{{ fmt(installment.total_amount) }} сум</p></div>
      <div class="field"><label>Статус</label><p>{{ installment.status }}</p></div>
      <div class="field"><label>Создана</label><p>{{ installment.created_at || '—' }}</p></div>
      <div class="field"><label>Запущена</label><p>{{ installment.started_at || '—' }}</p></div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.tab { padding: 24px 0; }
.field-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px 24px; }
.field { display: flex; flex-direction: column; gap: 4px; }
.field label { font-size: 11px; font-weight: 600; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.3px; }
.field p { margin: 0; font-size: 14px; color: var(--color-text); }
</style>
