<script lang="ts" setup generic="T extends Record<string, any>">
import { computed, ref, watch } from 'vue'

interface Column {
  prop: string
  label: string
  width?: string | number
  sortable?: boolean
  align?: 'left' | 'center' | 'right'
  formatter?: (row: T) => string | number
}

interface Props {
  items: T[]
  columns: Column[]
  total?: number
  loading?: boolean
  showActions?: boolean
  actionsWidth?: string | number
  searchPlaceholder?: string
}

const props = withDefaults(defineProps<Props>(), {
  total: 0,
  loading: false,
  showActions: true,
  actionsWidth: 180,
  searchPlaceholder: 'Search…',
})

const emit = defineEmits<{
  (e: 'query', params: { page: number; per_page: number; search: string | null; sort: string | null }): void
}>()

const search = ref('')
const page = ref(1)
const pageSize = ref(10)
const sort = ref<string | null>(null)

const query = () => emit('query', { page: page.value, per_page: pageSize.value, search: search.value || null, sort: sort.value })

function onSearch() {
  page.value = 1
  query()
}

function onPageChange(p: number) {
  page.value = p
  query()
}

function onSizeChange(s: number) {
  pageSize.value = s
  page.value = 1
  query()
}

function onSortChange(data: { prop: string | null; order: string | null }) {
  if (!data.order || !data.prop) {
    sort.value = null
  } else {
    sort.value = (data.order === 'descending' ? '-' : '') + data.prop
  }
  query()
}

const indexOf = (i: number) => (page.value - 1) * pageSize.value + i + 1

// Search input debounced
let timer: ReturnType<typeof setTimeout> | null = null
watch(search, () => {
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => onSearch(), 350)
})

// Initial load
query()
</script>

<template>
  <div class="universal-table">
    <div class="table-toolbar">
      <div class="toolbar-left">
        <el-input v-model="search" :placeholder="searchPlaceholder" size="default" class="toolbar-search" clearable>
          <template #prefix>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="search-icon">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
          </template>
        </el-input>
      </div>
      <div class="toolbar-right">
        <slot name="toolbar-actions" />
      </div>
    </div>

    <el-table
      v-loading="loading"
      :data="items"
      stripe
      @sort-change="onSortChange"
    >
      <el-table-column label="№" width="60" align="center">
        <template #default="{ $index }">{{ indexOf($index) }}</template>
      </el-table-column>

      <el-table-column
        v-for="col in columns"
        :key="col.prop"
        :prop="col.prop"
        :label="col.label"
        :width="col.width"
        :align="col.align || 'left'"
        :sortable="col.sortable ? 'custom' : false"
        show-overflow-tooltip
      >
        <template #default="scope">
          <slot :name="`cell-${col.prop}`" :row="(scope.row as T)" :value="scope.row[col.prop]">
            {{ col.formatter ? col.formatter(scope.row as T) : scope.row[col.prop] }}
          </slot>
        </template>
      </el-table-column>

      <el-table-column v-if="showActions" label="Actions" :width="actionsWidth" align="center" fixed="right">
        <template #default="scope">
          <slot name="row-actions" :row="(scope.row as T)" />
        </template>
      </el-table-column>

      <template #empty>
        <div class="table-empty">No data</div>
      </template>
    </el-table>

    <div class="table-footer">
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @current-change="onPageChange"
        @size-change="onSizeChange"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.universal-table {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 16px;
}

.table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.toolbar-search {
  width: 320px;
}

.toolbar-right {
  display: flex;
  gap: 8px;
  align-items: center;
}

.search-icon {
  width: 16px;
  height: 16px;
  color: var(--color-text-muted);
}

.table-empty {
  padding: 40px;
  text-align: center;
  color: var(--color-text-muted);
  font-size: 13px;
}

.table-footer {
  display: flex;
  justify-content: center;
  margin-top: 16px;
}

:deep(.el-table) {
  border-radius: var(--radius);
  border: 1px solid var(--color-border);
  overflow: hidden;
}

:deep(.el-table th.el-table__cell) {
  background: var(--color-bg) !important;
  height: 44px;
  font-size: 12px;
  font-weight: 600;
  color: var(--color-text-muted);
  letter-spacing: 0.3px;
  text-transform: uppercase;
}

:deep(.el-table td.el-table__cell) {
  height: 52px;
  font-size: 13px;
  color: var(--color-text);
}
</style>
