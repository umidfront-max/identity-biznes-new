import { ref } from 'vue'

export interface AppNotification {
  id: number
  title: string
  body?: string
  type?: 'info' | 'success' | 'warning' | 'danger'
  unread: boolean
  created_at: string
}

let _id = 1
const initial: AppNotification[] = [
  { id: _id++, title: 'Новая рассрочка', body: 'Создана рассрочка №1024 на 5 000 000 сум.', type: 'info', unread: true, created_at: 'Только что' },
  { id: _id++, title: 'Просрочка платежа', body: 'Клиент Aziz Karimov просрочил платёж 2 дня.', type: 'warning', unread: true, created_at: '15 мин назад' },
  { id: _id++, title: 'Кредитный отчёт готов', body: 'Скоринг кредитной истории для клиента №3 завершён.', type: 'success', unread: false, created_at: '2 часа назад' },
  { id: _id++, title: 'Платёж получен', body: 'Получен платёж 300 000 сум по рассрочке №1019.', type: 'success', unread: false, created_at: 'Вчера' },
]

export const notifications = ref<AppNotification[]>(initial)

export function unreadCount() {
  return notifications.value.filter((n) => n.unread).length
}

export function markAllRead() {
  notifications.value.forEach((n) => (n.unread = false))
}

export function dismiss(id: number) {
  notifications.value = notifications.value.filter((n) => n.id !== id)
}
