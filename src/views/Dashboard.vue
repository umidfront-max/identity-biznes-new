<script lang="ts" setup></script>

<template>
  <div class="page">
    <h1 class="page-title">Главная</h1>
    <div class="page-card">
      <p>Welcome to Identity Biznes admin panel.</p>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.page {
  padding: 24px;
}

.page-title {
  margin: 0 0 20px;
  font-size: 22px;
  font-weight: 600;
  color: var(--color-text);
  letter-spacing: -0.3px;
}

.page-card {
  padding: 24px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  color: var(--color-text);
}
</style>
