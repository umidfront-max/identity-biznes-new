import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/Login.vue'),
    meta: { title: 'Login', public: true },
  },
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: 'Главная', icon: 'home' },
      },
      // Management
      {
        path: 'management/branches',
        name: 'branches',
        component: () => import('@/views/management/branches/index.vue'),
        meta: { title: 'Филиалы' },
      },
      {
        path: 'management/branches/:id',
        name: 'branch-single',
        component: () => import('@/views/management/branches/Single.vue'),
        meta: { title: 'Филиал', breadcrumbHidden: false },
      },
      {
        path: 'management/users',
        name: 'users',
        component: () => import('@/views/management/users/index.vue'),
        meta: { title: 'Пользователи' },
      },
      {
        path: 'management/users/:id',
        name: 'user-single',
        component: () => import('@/views/management/users/Single.vue'),
        meta: { title: 'Пользователь' },
      },
      {
        path: 'management/roles',
        name: 'roles',
        component: () => import('@/views/management/roles/index.vue'),
        meta: { title: 'Роли' },
      },
      {
        path: 'management/roles/:id',
        name: 'role-single',
        component: () => import('@/views/management/roles/Single.vue'),
        meta: { title: 'Роль' },
      },
      {
        path: 'management/logs',
        name: 'logs',
        component: () => import('@/views/management/activeLogs/index.vue'),
        meta: { title: 'Журнал активности' },
      },
      // Customers
      {
        path: 'customers',
        name: 'customers',
        component: () => import('@/views/customers/index.vue'),
        meta: { title: 'Клиенты' },
      },
      {
        path: 'customers/:id',
        name: 'customer-single',
        component: () => import('@/views/customers/Single.vue'),
        meta: { title: 'Клиент' },
      },
      // Installments
      {
        path: 'installments',
        name: 'installments',
        component: () => import('@/views/installments/installments/index.vue'),
        meta: { title: 'Рассрочки' },
      },
      {
        path: 'installments/create',
        name: 'installment-create',
        component: () => import('@/views/installments/installments/Create.vue'),
        meta: { title: 'Новая рассрочка' },
      },
      {
        path: 'installments/:id',
        name: 'installment-single',
        component: () => import('@/views/installments/installments/Single.vue'),
        meta: { title: 'Рассрочка' },
      },
      {
        path: 'installments/tariffs',
        name: 'tariffs',
        component: () => import('@/views/installments/tariffs/index.vue'),
        meta: { title: 'Тарифы' },
      },
      {
        path: 'installments/tariffs/:id',
        name: 'tariff-single',
        component: () => import('@/views/installments/tariffs/Single.vue'),
        meta: { title: 'Тариф' },
      },
      {
        path: 'installments/transaction-types',
        name: 'transaction-types',
        component: () => import('@/views/installments/transactionTypes/index.vue'),
        meta: { title: 'Типы оплаты' },
      },
      {
        path: 'installments/calculator',
        name: 'calculator',
        component: () => import('@/views/installments/calculator/index.vue'),
        meta: { title: 'Калькулятор' },
      },
      // Scoring
      { path: 'scoring/credit-history', name: 'credit-history', component: () => import('@/views/scoring/creditHistory/index.vue'), meta: { title: 'Кредитная история' } },
      { path: 'scoring/credit-history/:id', name: 'credit-history-single', component: () => import('@/views/scoring/creditHistory/Single.vue'), meta: { title: 'Кредитная история' } },
      { path: 'scoring/humo', name: 'humo', component: () => import('@/views/scoring/humo/index.vue'), meta: { title: 'Humo' } },
      { path: 'scoring/humo/:id', name: 'humo-single', component: () => import('@/views/scoring/humo/Single.vue'), meta: { title: 'Humo' } },
      { path: 'scoring/uzcard', name: 'uzcard', component: () => import('@/views/scoring/uzcard/index.vue'), meta: { title: 'Uzcard' } },
      { path: 'scoring/uzcard/:id', name: 'uzcard-single', component: () => import('@/views/scoring/uzcard/Single.vue'), meta: { title: 'Uzcard' } },
      { path: 'scoring/pension', name: 'pension', component: () => import('@/views/scoring/pension/index.vue'), meta: { title: 'Пенсия' } },
      { path: 'scoring/pension/:id', name: 'pension-single', component: () => import('@/views/scoring/pension/Single.vue'), meta: { title: 'Пенсия' } },
      { path: 'scoring/mib', name: 'mib', component: () => import('@/views/scoring/mib/index.vue'), meta: { title: 'МИБ' } },
      { path: 'scoring/mib/:id', name: 'mib-single', component: () => import('@/views/scoring/mib/Single.vue'), meta: { title: 'МИБ' } },
      { path: 'scoring/tax', name: 'tax', component: () => import('@/views/scoring/tax/index.vue'), meta: { title: 'Налоги' } },
      { path: 'scoring/tax/:id', name: 'tax-single', component: () => import('@/views/scoring/tax/Single.vue'), meta: { title: 'Налоги' } },
      { path: 'scoring/inps', name: 'inps', component: () => import('@/views/scoring/inps/index.vue'), meta: { title: 'ИНПС' } },
      { path: 'scoring/inps/:id', name: 'inps-single', component: () => import('@/views/scoring/inps/Single.vue'), meta: { title: 'ИНПС' } },
      // Profile
      {
        path: 'profile',
        name: 'profile',
        component: () => import('@/views/profile/index.vue'),
        meta: { title: 'Профиль' },
      },
      // Errors
      { path: '403', name: '403', component: () => import('@/views/error/403.vue'), meta: { title: '403' } },
      { path: '500', name: '500', component: () => import('@/views/error/500.vue'), meta: { title: '500' } },
      { path: '503', name: '503', component: () => import('@/views/error/503.vue'), meta: { title: '503' } },
    ],
  },
  { path: '/404', name: '404', component: () => import('@/views/error/404.vue'), meta: { public: true } },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404',
  },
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
