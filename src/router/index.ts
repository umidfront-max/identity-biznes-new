import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

/**
 * meta.titleKey — i18n translation key for header page title.
 *                 Header looks it up via $t() so language switches live.
 */
const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/Login.vue'),
    meta: { titleKey: 'login.login', public: true },
  },
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', name: 'dashboard', component: () => import('@/views/Dashboard.vue'), meta: { titleKey: 'nav.dashboard' } },

      // Management
      { path: 'management/branches', name: 'branches', component: () => import('@/views/management/branches/index.vue'), meta: { titleKey: 'nav.branches' } },
      { path: 'management/branches/:id', name: 'branch-single', component: () => import('@/views/management/branches/Single.vue'), meta: { titleKey: 'nav.branches' } },
      { path: 'management/users', name: 'users', component: () => import('@/views/management/users/index.vue'), meta: { titleKey: 'nav.users' } },
      { path: 'management/users/:id', name: 'user-single', component: () => import('@/views/management/users/Single.vue'), meta: { titleKey: 'nav.users' } },
      { path: 'management/roles', name: 'roles', component: () => import('@/views/management/roles/index.vue'), meta: { titleKey: 'nav.roles' } },
      { path: 'management/roles/:id', name: 'role-single', component: () => import('@/views/management/roles/Single.vue'), meta: { titleKey: 'nav.roles' } },
      { path: 'management/logs', name: 'logs', component: () => import('@/views/management/activeLogs/index.vue'), meta: { titleKey: 'nav.logs' } },

      // Customers
      { path: 'customers', name: 'customers', component: () => import('@/views/customers/index.vue'), meta: { titleKey: 'nav.customers' } },
      { path: 'customers/:id', name: 'customer-single', component: () => import('@/views/customers/Single.vue'), meta: { titleKey: 'nav.customers' } },

      // Installments
      { path: 'installments', name: 'installments', component: () => import('@/views/installments/installments/index.vue'), meta: { titleKey: 'nav.installments' } },
      { path: 'installments/create', name: 'installment-create', component: () => import('@/views/installments/installments/Create.vue'), meta: { titleKey: 'nav.installments' } },
      { path: 'installments/:id', name: 'installment-single', component: () => import('@/views/installments/installments/Single.vue'), meta: { titleKey: 'nav.installments' } },
      { path: 'installments/tariffs', name: 'tariffs', component: () => import('@/views/installments/tariffs/index.vue'), meta: { titleKey: 'nav.tariffs' } },
      { path: 'installments/tariffs/:id', name: 'tariff-single', component: () => import('@/views/installments/tariffs/Single.vue'), meta: { titleKey: 'nav.tariffs' } },
      { path: 'installments/transaction-types', name: 'transaction-types', component: () => import('@/views/installments/transactionTypes/index.vue'), meta: { titleKey: 'nav.transaction_types' } },
      { path: 'installments/calculator', name: 'calculator', component: () => import('@/views/installments/calculator/index.vue'), meta: { titleKey: 'nav.calculator' } },

      // Scoring
      { path: 'scoring/credit-history', name: 'credit-history', component: () => import('@/views/scoring/creditHistory/index.vue'), meta: { titleKey: 'nav.credit_history' } },
      { path: 'scoring/credit-history/:id', name: 'credit-history-single', component: () => import('@/views/scoring/creditHistory/Single.vue'), meta: { titleKey: 'nav.credit_history' } },
      { path: 'scoring/humo', name: 'humo', component: () => import('@/views/scoring/humo/index.vue'), meta: { titleKey: 'nav.humo' } },
      { path: 'scoring/humo/:id', name: 'humo-single', component: () => import('@/views/scoring/humo/Single.vue'), meta: { titleKey: 'nav.humo' } },
      { path: 'scoring/uzcard', name: 'uzcard', component: () => import('@/views/scoring/uzcard/index.vue'), meta: { titleKey: 'nav.uzcard' } },
      { path: 'scoring/uzcard/:id', name: 'uzcard-single', component: () => import('@/views/scoring/uzcard/Single.vue'), meta: { titleKey: 'nav.uzcard' } },
      { path: 'scoring/pension', name: 'pension', component: () => import('@/views/scoring/pension/index.vue'), meta: { titleKey: 'nav.pension' } },
      { path: 'scoring/pension/:id', name: 'pension-single', component: () => import('@/views/scoring/pension/Single.vue'), meta: { titleKey: 'nav.pension' } },
      { path: 'scoring/mib', name: 'mib', component: () => import('@/views/scoring/mib/index.vue'), meta: { titleKey: 'nav.mib' } },
      { path: 'scoring/mib/:id', name: 'mib-single', component: () => import('@/views/scoring/mib/Single.vue'), meta: { titleKey: 'nav.mib' } },
      { path: 'scoring/tax', name: 'tax', component: () => import('@/views/scoring/tax/index.vue'), meta: { titleKey: 'nav.tax' } },
      { path: 'scoring/tax/:id', name: 'tax-single', component: () => import('@/views/scoring/tax/Single.vue'), meta: { titleKey: 'nav.tax' } },
      { path: 'scoring/inps', name: 'inps', component: () => import('@/views/scoring/inps/index.vue'), meta: { titleKey: 'nav.inps' } },
      { path: 'scoring/inps/:id', name: 'inps-single', component: () => import('@/views/scoring/inps/Single.vue'), meta: { titleKey: 'nav.inps' } },

      // Profile
      { path: 'profile', name: 'profile', component: () => import('@/views/profile/index.vue'), meta: { titleKey: 'nav.profile' } },

      // Errors
      { path: '403', name: '403', component: () => import('@/views/error/403.vue'), meta: { titleKey: '' } },
      { path: '500', name: '500', component: () => import('@/views/error/500.vue'), meta: { titleKey: '' } },
      { path: '503', name: '503', component: () => import('@/views/error/503.vue'), meta: { titleKey: '' } },
    ],
  },
  { path: '/404', name: '404', component: () => import('@/views/error/404.vue'), meta: { public: true } },
  { path: '/:pathMatch(.*)*', redirect: '/404' },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  if (to.meta.public) return next()
  if (!auth.token) return next({ path: '/login' })
  return next()
})

export default router
