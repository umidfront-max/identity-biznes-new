<script lang="ts" setup>
import { ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { installmentCommentApi, type InstallmentComment } from '@/services/installments'

const props = defineProps<{ installmentId: number }>()
const items = ref<InstallmentComment[]>([])
const loading = ref(false)
const newText = ref('')
const saving = ref(false)

async function load() {
  if (!props.installmentId) return
  loading.value = true
  const [err, res] = await installmentCommentApi.list(props.installmentId, { page: 1, per_page: 100 })
  loading.value = false
  if (err || !res) return
  items.value = res.data
}

watch(() => props.installmentId, (id) => { if (id) load() }, { immediate: true })

async function add() {
  if (!newText.value.trim()) return
  saving.value = true
  const [err] = await installmentCommentApi.create(props.installmentId, { id: 0, installment_id: props.installmentId, text: newText.value })
  saving.value = false
  if (err) return
  newText.value = ''
  load()
}

async function remove(row: InstallmentComment) {
  try { await ElMessageBox.confirm('Удалить?', 'Confirm', { type: 'warning' }) } catch { return }
  const [err] = await installmentCommentApi.remove(props.installmentId, [row.id])
  if (err) return
  ElMessage.success('Удалено')
  load()
}
</script>

<template>
  <div class="tab" v-loading="loading">
    <div class="composer">
      <el-input v-model="newText" type="textarea" :rows="3" placeholder="Напишите комментарий…" />
      <div class="composer-actions">
        <el-button type="primary" :loading="saving" :disabled="!newText.trim()" @click="add">Добавить</el-button>
      </div>
    </div>

    <ul class="list">
      <li v-for="c in items" :key="c.id" class="comment">
        <div class="comment-head">
          <span class="author">{{ c.author || 'Аноним' }}</span>
          <span class="date">{{ c.created_at }}</span>
        </div>
        <p class="text">{{ c.text }}</p>
        <button class="remove-btn" @click="remove(c)">Удалить</button>
      </li>
      <li v-if="!items.length" class="empty">Нет комментариев</li>
    </ul>
  </div>
</template>

<style lang="scss" scoped>
.tab { padding: 24px 0; }
.composer { margin-bottom: 20px; }
.composer-actions { display: flex; justify-content: flex-end; margin-top: 8px; }
.list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 12px; }
.comment { padding: 16px; background: var(--color-bg); border: 1px solid var(--color-border); border-radius: var(--radius); position: relative; }
.comment-head { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 12px; }
.author { font-weight: 600; color: var(--color-text); }
.date { color: var(--color-text-muted); }
.text { margin: 0; font-size: 14px; color: var(--color-text); white-space: pre-wrap; }
.remove-btn { position: absolute; top: 12px; right: 12px; padding: 4px 8px; font-size: 11px; background: transparent; border: none; color: var(--color-danger); cursor: pointer; opacity: 0; transition: opacity 0.15s ease; }
.comment:hover .remove-btn { opacity: 1; }
.empty { padding: 24px; text-align: center; color: var(--color-text-muted); font-size: 13px; }
</style>
