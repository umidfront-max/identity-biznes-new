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
      {
        path: 'branches',
        name: 'branches',
        component: () => import('@/views/Placeholder.vue'),
        meta: { title: 'Филиалы', icon: 'branches' },
      },
      {
        path: 'customers',
        name: 'customers',
        component: () => import('@/views/Placeholder.vue'),
        meta: { title: 'Клиенты', icon: 'customers' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard',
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
