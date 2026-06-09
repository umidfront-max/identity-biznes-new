<script lang="ts" setup>
import type { Customer } from '@/services/customers'
defineProps<{ customer: Customer }>()
</script>

<template>
  <div class="tab">
    <div class="field-grid">
      <div class="field"><label>Имя</label><p>{{ customer.first_name }}</p></div>
      <div class="field"><label>Фамилия</label><p>{{ customer.last_name }}</p></div>
      <div class="field"><label>Отчество</label><p>{{ customer.middle_name || '—' }}</p></div>
      <div class="field"><label>Серия / Номер</label><p>{{ customer.passport_serial }} {{ customer.passport_number }}</p></div>
      <div class="field"><label>ПИНФЛ</label><p>{{ customer.passport_pinfl || '—' }}</p></div>
      <div class="field"><label>Дата рождения</label><p>{{ customer.birth_date || '—' }}</p></div>
      <div class="field"><label>Пол</label><p>{{ customer.gender === 1 ? 'Мужской' : customer.gender === 2 ? 'Женский' : '—' }}</p></div>
      <div class="field"><label>Телефон</label><p>{{ customer.phone || '—' }}</p></div>
      <div class="field"><label>Email</label><p>{{ customer.email || '—' }}</p></div>
      <div class="field full"><label>Адрес</label><p>{{ customer.address || '—' }}</p></div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.tab { padding: 24px 0; }
.field-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px 24px; }
.field { display: flex; flex-direction: column; gap: 4px; }
.field.full { grid-column: 1 / -1; }
.field label { font-size: 11px; font-weight: 600; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.3px; }
.field p { margin: 0; font-size: 14px; color: var(--color-text); }
</style>
