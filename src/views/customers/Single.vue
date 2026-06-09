<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { customersApi, getCustomerDefault, type Customer } from '@/services/customers'
import CustomerAbout from './tabs/About.vue'
import CustomerAddress from './tabs/Address.vue'
import CustomerCard from './tabs/Card.vue'
import CustomerPhone from './tabs/Phone.vue'

const route = useRoute()
const router = useRouter()
const customer = ref<Customer>(getCustomerDefault())
const loading = ref(false)
const activeTab = ref('about')

async function load() {
  const id = Number(route.params.id)
  if (!id) return
  loading.value = true
  const [err, res] = await customersApi.get(id)
  loading.value = false
  if (err || !res) return
  customer.value = res.data
}

onMounted(load)
</script>

<template>
  <div class="page" v-loading="loading">
    <div class="page-header">
      <button class="back-btn" @click="router.back()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg></button>
      <h1>{{ customer.last_name }} {{ customer.first_name }}</h1>
    </div>

    <el-tabs v-model="activeTab" class="customer-tabs">
      <el-tab-pane label="Информация" name="about"><CustomerAbout :customer="customer" /></el-tab-pane>
      <el-tab-pane label="Адреса" name="address"><CustomerAddress :customer-id="customer.id" /></el-tab-pane>
      <el-tab-pane label="Карты" name="card"><CustomerCard :customer-id="customer.id" /></el-tab-pane>
      <el-tab-pane label="Телефоны" name="phone"><CustomerPhone :customer-id="customer.id" /></el-tab-pane>
    </el-tabs>
  </div>
</template>

<style lang="scss" scoped>
.page { padding: 24px; }
.page-header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
.back-btn { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); color: var(--color-text); cursor: pointer; }
.back-btn:hover { background: var(--color-surface-2); color: var(--color-primary); }
.back-btn svg { width: 18px; height: 18px; }
.page-header h1 { margin: 0; font-size: 22px; font-weight: 600; color: var(--color-text); letter-spacing: -0.3px; }
.customer-tabs { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: 0 20px; }
:deep(.el-tabs__header) { margin-bottom: 0; }
:deep(.el-tabs__nav-wrap::after) { background: var(--color-border); height: 1px; }
:deep(.el-tabs__item) { font-weight: 500; color: var(--color-text-muted); }
:deep(.el-tabs__item.is-active) { color: var(--color-primary); }
:deep(.el-tabs__active-bar) { background: var(--color-primary); }
</style>
