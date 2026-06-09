<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { branchesApi, getBranchDefault, type Branch } from '@/services/branches'

const route = useRoute()
const router = useRouter()
const branch = ref<Branch>(getBranchDefault())
const loading = ref(false)

async function load() {
  const id = Number(route.params.id)
  if (!id) return
  loading.value = true
  const [err, res] = await branchesApi.get(id)
  loading.value = false
  if (err || !res) return
  branch.value = res.data
}

onMounted(load)
</script>

<template>
  <div class="page" v-loading="loading">
    <div class="page-header">
      <button class="back-btn" @click="router.back()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
      </button>
      <h1>{{ branch.name || 'Branch' }}</h1>
    </div>

    <div class="card">
      <div class="field-grid">
        <div class="field">
          <label>Имя</label>
          <p>{{ branch.name }}</p>
        </div>
        <div class="field">
          <label>ИНН</label>
          <p>{{ branch.inn }}</p>
        </div>
        <div class="field full">
          <label>Адрес</label>
          <p>{{ branch.address }}</p>
        </div>
        <div class="field">
          <label>Создан</label>
          <p>{{ branch.created_at || '—' }}</p>
        </div>
        <div class="field">
          <label>Обновлён</label>
          <p>{{ branch.updated_at || '—' }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.page {
  padding: 24px;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  color: var(--color-text);
  cursor: pointer;
  transition: var(--transition);
}

.back-btn:hover {
  background: var(--color-surface-2);
  color: var(--color-primary);
}

.back-btn svg {
  width: 18px;
  height: 18px;
}

.page-header h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  color: var(--color-text);
  letter-spacing: -0.3px;
}

.card {
  padding: 24px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}

.field-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px 24px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.field.full {
  grid-column: 1 / -1;
}

.field label {
  font-size: 11px;
  font-weight: 600;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.field p {
  margin: 0;
  font-size: 14px;
  color: var(--color-text);
}
</style>
