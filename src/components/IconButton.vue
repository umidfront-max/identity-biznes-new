<script lang="ts" setup>
interface Props {
  variant?: 'view' | 'edit' | 'delete' | 'default'
  size?: 'sm' | 'md'
}

withDefaults(defineProps<Props>(), { variant: 'default', size: 'md' })
</script>

<template>
  <button class="icon-btn" :class="[`is-${variant}`, `size-${size}`]">
    <svg v-if="variant === 'view'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
    <svg v-else-if="variant === 'edit'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
    <svg v-else-if="variant === 'delete'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" />
    </svg>
    <slot v-else />
  </button>
</template>

<style lang="scss" scoped>
.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: var(--radius);
  cursor: pointer;
  transition: var(--transition);
  color: #fff;
}

.icon-btn svg {
  width: 16px;
  height: 16px;
}

.size-md {
  width: 34px;
  height: 34px;
}

.size-sm {
  width: 28px;
  height: 28px;
}

.size-sm svg {
  width: 14px;
  height: 14px;
}

.is-view {
  background: #3b82f6;
}

.is-view:hover {
  background: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(37, 99, 235, 0.3);
}

.is-edit {
  background: var(--color-warning);
}

.is-edit:hover {
  background: #d97706;
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(245, 158, 11, 0.35);
}

.is-delete {
  background: var(--color-danger);
}

.is-delete:hover {
  background: #dc2626;
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(239, 68, 68, 0.35);
}

.is-default {
  background: var(--color-surface-2);
  color: var(--color-text);
}

.is-default:hover {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}
</style>
