<script lang="ts" setup>
import { ref } from 'vue'
import UniversalTable from '@/components/UniversalTable.vue'
import { profileApi } from '@/services/profile'

const items = ref<any[]>([])
const total = ref(0)
const loading = ref(false)

const columns = [
  { prop: 'action', label: 'Действие' },
  { prop: 'ip', label: 'IP' },
  { prop: 'device', label: 'Устройство' },
  { prop: 'created_at', label: 'Дата', width: 180 },
]

async function load(params: any) {
  loading.value = true
  const [err, res] = await profileApi.myLogs(params)
  loading.value = false
  if (err || !res) return
  items.value = res.data
  total.value = res.meta.total
}
</script>

<template>
  <div class="tab">
    <UniversalTable :items="items" :columns="columns" :total="total" :loading="loading" :show-actions="false" search-placeholder="Поиск" @query="load" />
  </div>
</template>

<style lang="scss" scoped>
.tab { padding: 24px 0; }
</style>
