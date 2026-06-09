<script lang="ts" setup>
import { ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { installmentDocumentApi, type InstallmentDocument } from '@/services/installments'

const props = defineProps<{ installmentId: number }>()
const items = ref<InstallmentDocument[]>([])
const loading = ref(false)

async function load() {
  if (!props.installmentId) return
  loading.value = true
  const [err, res] = await installmentDocumentApi.list(props.installmentId, { page: 1, per_page: 100 })
  loading.value = false
  if (err || !res) return
  items.value = res.data
}

watch(() => props.installmentId, (id) => { if (id) load() }, { immediate: true })

async function remove(row: InstallmentDocument) {
  try { await ElMessageBox.confirm(`Удалить "${row.name}"?`, 'Confirm', { type: 'warning' }) } catch { return }
  const [err] = await installmentDocumentApi.remove(props.installmentId, [row.id])
  if (err) return
  ElMessage.success('Удалено')
  load()
}

const fmtSize = (b?: number) => {
  if (!b) return ''
  if (b < 1024) return `${b} B`
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`
  return `${(b / 1024 / 1024).toFixed(1)} MB`
}
</script>

<template>
  <div class="tab" v-loading="loading">
    <div class="docs">
      <div v-for="d in items" :key="d.id" class="doc">
        <div class="doc-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
          </svg>
        </div>
        <div class="doc-info">
          <a :href="d.url" target="_blank" rel="noopener" class="doc-name">{{ d.name }}</a>
          <div class="doc-meta">{{ fmtSize(d.size) }}<span v-if="d.uploaded_at"> · {{ d.uploaded_at }}</span></div>
        </div>
        <button class="doc-remove" @click="remove(d)">Удалить</button>
      </div>
      <div v-if="!items.length" class="empty">Документы не загружены</div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.tab { padding: 24px 0; }
.docs { display: flex; flex-direction: column; gap: 10px; }
.doc { display: flex; align-items: center; gap: 14px; padding: 14px 16px; background: var(--color-bg); border: 1px solid var(--color-border); border-radius: var(--radius); }
.doc-icon { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; background: var(--color-primary-soft); color: var(--color-primary); border-radius: var(--radius); flex-shrink: 0; }
.doc-icon svg { width: 20px; height: 20px; }
.doc-info { flex: 1; min-width: 0; }
.doc-name { display: block; font-size: 14px; font-weight: 500; color: var(--color-text); }
.doc-name:hover { color: var(--color-primary); }
.doc-meta { margin-top: 2px; font-size: 12px; color: var(--color-text-muted); }
.doc-remove { padding: 6px 12px; font-size: 12px; background: transparent; border: 1px solid var(--color-border); border-radius: var(--radius); color: var(--color-danger); cursor: pointer; transition: var(--transition); }
.doc-remove:hover { background: var(--color-danger); color: #fff; border-color: var(--color-danger); }
.empty { padding: 40px; text-align: center; color: var(--color-text-muted); font-size: 13px; }
</style>
