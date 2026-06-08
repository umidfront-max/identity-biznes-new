<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElNotification, type FormInstance } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'

const { t } = useI18n()
const router = useRouter()
const auth = useAuthStore()

const formRef = ref<FormInstance>()
const loading = ref(false)
const form = ref({ username: '', password: '' })

const rules = {
  username: [{ required: true, message: 'Username required', trigger: 'blur' }],
  password: [
    { required: true, message: 'Password required', trigger: 'blur' },
    { min: 4, message: 'At least 4 characters', trigger: 'blur' },
  ],
}

function greeting(): string {
  const h = new Date().getHours()
  if (h < 12) return t('login.good_morning')
  if (h < 18) return t('login.good_afternoon')
  return t('login.good_evening')
}

async function handleLogin() {
  await formRef.value?.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      // Mock auth — accepts any credentials
      await new Promise((r) => setTimeout(r, 400))
      auth.setSession('mock-token-' + Date.now(), {
        username: form.value.username,
        first_name: 'Admin',
        last_name: form.value.username,
      })
      ElNotification({
        title: t('login.welcome'),
        message: greeting(),
        type: 'success',
      })
      router.push('/')
    } finally {
      loading.value = false
    }
  })
}
</script>

<template>
  <div class="login-page">
    <div class="login-box">
      <div class="login-brand">
        <div class="brand-mark">IB</div>
        <span class="brand-name">Identity Biznes</span>
      </div>

      <div class="login-heading">
        <h1>{{ $t('login.hello') }}</h1>
        <p>{{ $t('login.welcome_to') }}Identity Biznes</p>
      </div>

      <el-form ref="formRef" label-position="top" :model="form" :rules="rules" @submit.prevent="handleLogin">
        <el-form-item :label="$t('login.placeholders.user_name')" prop="username">
          <el-input v-model.trim="form.username" :placeholder="$t('login.placeholders.user_name')" size="large" clearable />
        </el-form-item>
        <el-form-item :label="$t('login.placeholders.password')" prop="password">
          <el-input
            v-model.trim="form.password"
            :placeholder="$t('login.placeholders.password')"
            size="large"
            type="password"
            show-password
          />
        </el-form-item>
        <el-button class="login-submit" :loading="loading" native-type="submit" size="large" type="primary">
          {{ $t('login.login') }}
        </el-button>
      </el-form>

      <div class="login-hint">Demo: admin / admin</div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.login-page {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 24px;
  background: var(--color-bg);
}

.login-box {
  width: 100%;
  max-width: 400px;
  padding: 40px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
}

.login-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 36px;
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  font-size: 13px;
  font-weight: 700;
  color: #fff;
  letter-spacing: -0.5px;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  border-radius: var(--radius);
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.25);
}

.brand-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
}

.login-heading {
  margin-bottom: 28px;

  h1 {
    margin: 0;
    font-size: 24px;
    font-weight: 600;
    color: var(--color-text);
    letter-spacing: -0.4px;
  }

  p {
    margin: 6px 0 0;
    font-size: 14px;
    color: var(--color-text-muted);
  }
}

.login-submit {
  width: 100%;
  height: 44px;
  margin-top: 8px;
  font-size: 14px;
  font-weight: 600;
  border-radius: var(--radius-lg) !important;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.2);
}

.login-hint {
  margin-top: 24px;
  text-align: center;
  font-size: 12px;
  color: var(--color-text-soft);
}

:deep(.el-form-item) {
  margin-bottom: 18px;
}

:deep(.el-form-item__label) {
  padding: 0 0 6px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text);
}

@media (max-width: 480px) {
  .login-box {
    padding: 32px 24px;
    border: none;
    background: transparent;
  }
}
</style>
