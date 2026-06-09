<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { rolesApi, getRoleDefault, type Role } from '@/services/roles'

const route = useRoute()
const router = useRouter()
const role = ref<Role>(getRoleDefault())
const loading = ref(false)

async function load() {
  const id = Number(route.params.id)
  if (!id) return
  loading.value = true
  const [err, res] = await rolesApi.get(id)
  loading.value = false
  if (err || !res) return
  role.value = res.data
}

onMounted(load)
</script>

<template>
  <div class="page" v-loading="loading">
    <div class="page-header">
      <button class="back-btn" @click="router.back()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg></button>
      <h1>{{ role.name }}</h1>
    </div>

    <div class="card">
      <div class="field"><label>Описание</label><p>{{ role.description || '—' }}</p></div>
      <div class="field" style="margin-top: 16px">
        <label>Разрешения</label>
        <div class="perms">
          <span v-for="p in role.permissions" :key="p" class="perm-chip">{{ p }}</span>
          <span v-if="!role.permissions || role.permissions.length === 0" class="perm-empty">—</span>
        </div>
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
.field { display: flex; flex-direction: column; gap: 4px; }
.field label { font-size: 11px; font-weight: 600; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.3px; }
.field p { margin: 0; font-size: 14px; color: var(--color-text); }
.perms { display: flex; flex-wrap: wrap; gap: 6px; }
.perm-chip { padding: 4px 10px; font-size: 12px; font-weight: 500; color: var(--color-primary); background: var(--color-primary-soft); border-radius: var(--radius-sm); }
.perm-empty { color: var(--color-text-muted); }
</style>
