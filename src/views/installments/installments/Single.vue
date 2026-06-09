<script lang="ts" setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { installmentsApi, getInstallmentDefault, type Installment } from '@/services/installments'
import InstallmentAbout from './tabs/About.vue'
import InstallmentTransactions from './tabs/Transactions.vue'
import InstallmentGuarantors from './tabs/Guarantors.vue'
import InstallmentComments from './tabs/Comments.vue'
import InstallmentDocuments from './tabs/Documents.vue'

const route = useRoute()
const router = useRouter()
const installment = ref<Installment>(getInstallmentDefault())
const loading = ref(false)
const activeTab = ref('about')

async function load() {
  const id = Number(route.params.id); if (!id) return
  loading.value = true
  const [err, res] = await installmentsApi.get(id)
  loading.value = false
  if (err || !res) return
  installment.value = res.data
}

async function transition(action: 'start' | 'cancel' | 'freeze' | 'finish', confirmText: string) {
  try { await ElMessageBox.confirm(confirmText, 'Confirm', { type: 'warning' }) } catch { return }
  const [err] = await installmentsApi[action](installment.value.id)
  if (err) return
  ElMessage.success('OK')
  load()
}

onMounted(load)
</script>

<template>
  <div class="page" v-loading="loading">
    <div class="page-header">
      <button class="back-btn" @click="router.back()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg></button>
      <h1>Рассрочка №{{ installment.id }}</h1>
      <div class="actions">
        <el-button v-if="installment.status === 'pending'" type="primary" @click="transition('start', 'Запустить рассрочку?')">Запустить</el-button>
        <el-button v-if="installment.status === 'active'" type="warning" @click="transition('freeze', 'Заморозить?')">Заморозить</el-button>
        <el-button v-if="installment.status === 'active'" type="primary" @click="transition('finish', 'Завершить рассрочку?')">Завершить</el-button>
        <el-button v-if="['pending', 'active'].includes(installment.status)" type="danger" @click="transition('cancel', 'Отменить?')">Отменить</el-button>
      </div>
    </div>

    <el-tabs v-model="activeTab" class="ins-tabs">
      <el-tab-pane label="Информация" name="about"><InstallmentAbout :installment="installment" /></el-tab-pane>
      <el-tab-pane label="Транзакции" name="tx"><InstallmentTransactions :installment-id="installment.id" /></el-tab-pane>
      <el-tab-pane label="Поручители" name="guarantors"><InstallmentGuarantors :installment-id="installment.id" /></el-tab-pane>
      <el-tab-pane label="Комментарии" name="comments"><InstallmentComments :installment-id="installment.id" /></el-tab-pane>
      <el-tab-pane label="Документы" name="documents"><InstallmentDocuments :installment-id="installment.id" /></el-tab-pane>
    </el-tabs>
  </div>
</template>

<style lang="scss" scoped>
.page { padding: 24px; }
.page-header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
.back-btn { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius); color: var(--color-text); cursor: pointer; }
.back-btn:hover { background: var(--color-surface-2); color: var(--color-primary); }
.back-btn svg { width: 18px; height: 18px; }
.page-header h1 { margin: 0; font-size: 22px; font-weight: 600; color: var(--color-text); letter-spacing: -0.3px; flex: 1; }
.actions { display: flex; gap: 8px; }
.ins-tabs { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: 0 20px; }
:deep(.el-tabs__header) { margin-bottom: 0; }
:deep(.el-tabs__item) { font-weight: 500; color: var(--color-text-muted); }
:deep(.el-tabs__item.is-active) { color: var(--color-primary); }
:deep(.el-tabs__active-bar) { background: var(--color-primary); }
</style>
