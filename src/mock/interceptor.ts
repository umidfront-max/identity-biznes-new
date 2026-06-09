/**
 * RESTful mock interceptor — matches the new services in src/services/*
 * Uses existing mock data from data.ts.
 */

import {
  mockProfile,
  mockCustomers,
  mockBranches,
  mockTariffs,
  mockInstallments,
  mockTransactions,
  mockTransactionTypes,
  mockUsers,
  mockRoles,
  mockCreditHistory,
  mockHumo,
  mockUzcard,
  mockInpsHistory,
  mockPensionInfo,
  mockMib,
  mockTax,
  mockLogs,
} from './data'

interface MockRoute {
  method: string
  pattern: RegExp
  handler: (params: Record<string, string>, data?: any, query?: any) => any
}

let nextId = 1000
const now = () => new Date().toISOString()

function wrapList<T>(data: T[], total?: number) {
  return { data, meta: { total: total ?? data.length, per_page: data.length || 10 } }
}

function wrapSingle<T>(data: T, message = 'Success') {
  return { data, message, success: true }
}

// ===== Field normalization (mock data uses legacy field names) =====
function normalizeTariff(t: any): any {
  if (!t) return t
  return {
    ...t,
    interest_rate: t.interest_rate ?? t.percent ?? 0,
    min_term: t.min_term ?? t.min_period ?? 1,
    max_term: t.max_term ?? t.max_period ?? 12,
    initial_payment_percent: t.initial_payment_percent ?? t.min_initial_fee ?? 0,
  }
}

function normalizeCustomer(c: any): any {
  if (!c) return c
  const mainPhone = c.phone || (Array.isArray(c.phones) && c.phones[0]?.phone) || ''
  return {
    ...c,
    passport_serial: c.passport_serial ?? c.passport_series ?? '',
    passport_pinfl: c.passport_pinfl ?? c.pinfl ?? '',
    phone: mainPhone,
    address: c.address ?? (Array.isArray(c.addresses) && c.addresses[0]?.address) ?? '',
  }
}

function normalizeInstallment(i: any): any {
  if (!i) return i
  const tariff = normalizeTariff(i.tariff || {})
  return {
    ...i,
    customer_name: i.customer_name ?? (i.customer ? `${i.customer.last_name} ${i.customer.first_name}` : ''),
    tariff_name: i.tariff_name ?? i.tariff?.name ?? '',
    initial_payment: i.initial_payment ?? i.initial_fee ?? 0,
    term: i.term ?? tariff.max_term ?? 6,
    status: i.status || 'pending',
    monthly_payment: i.monthly_payment ?? Math.round((i.amount + (tariff.interest_rate * 0.01 * i.amount / 12) * (tariff.max_term || 6)) / (tariff.max_term || 6)),
    total_amount: i.total_amount ?? Math.round(i.amount * (1 + (tariff.interest_rate || 0) / 100)),
  }
}

function normalizeUser(u: any): any {
  if (!u) return u
  return {
    ...u,
    phone: u.phone ?? '',
    email: u.email ?? '',
    status: u.status ?? 1,
  }
}

function tsToIso(ts: any): string {
  if (!ts) return ''
  if (typeof ts === 'string') return ts
  // Unix timestamp (seconds) → ISO date string
  const ms = ts < 1e12 ? ts * 1000 : ts
  const d = new Date(ms)
  if (isNaN(d.getTime())) return ''
  return d.toISOString().slice(0, 16).replace('T', ' ')
}

function mapScoringStatus(s: any): string {
  if (typeof s === 'string') return s
  // Common convention from mock: 0/1=pending, 2=success, 3=failed
  if (s === 2) return 'success'
  if (s === 3 || s === -1) return 'failed'
  return 'pending'
}

function normalizeScoring(it: any): any {
  if (!it) return it
  const req = it.request || {}
  const firstName = req.first_name || req.firstname || ''
  const lastName = req.last_name || req.lastname || ''
  const customer_name = it.customer_name || (firstName || lastName ? `${lastName} ${firstName}`.trim() : '')
    || (req.pinfl ? `ПИНФЛ: ${req.pinfl}` : '')
    || (req.card_number ? `Карта ****${String(req.card_number).slice(-4)}` : '')
    || (req.phone ? String(req.phone) : '—')
  return {
    ...it,
    status: mapScoringStatus(it.status),
    customer_name,
    created_at: tsToIso(it.created_at),
    updated_at: tsToIso(it.updated_at),
  }
}

// Pagination + search helper
function paginate<T extends Record<string, any>>(items: T[], query: any, searchFields: string[] = []): { data: T[]; total: number } {
  let filtered = [...items]
  const search = (query?.search || '').toString().toLowerCase().trim()
  if (search && searchFields.length) {
    filtered = filtered.filter((item) =>
      searchFields.some((f) => String(item[f] ?? '').toLowerCase().includes(search))
    )
  }
  const sort = query?.sort
  if (sort) {
    const desc = sort.startsWith('-')
    const field = desc ? sort.slice(1) : sort
    filtered.sort((a, b) => {
      const av = a[field]; const bv = b[field]
      if (av < bv) return desc ? 1 : -1
      if (av > bv) return desc ? -1 : 1
      return 0
    })
  }
  const total = filtered.length
  const page = Number(query?.page) || 1
  const perPage = Number(query?.per_page) || 10
  const start = (page - 1) * perPage
  return { data: filtered.slice(start, start + perPage), total }
}

// Sub-resource stores (in-memory)
const customerAddresses: Record<number, any[]> = {}
const customerCards: Record<number, any[]> = {}
const customerPhones: Record<number, any[]> = {}
const installmentTransactions: Record<number, any[]> = {}
const installmentGuarantors: Record<number, any[]> = {}
const installmentComments: Record<number, any[]> = {}
const installmentDocuments: Record<number, any[]> = {}

// Seed some sub-resource data
;[1, 2, 3].forEach((cid) => {
  customerAddresses[cid] = [
    { id: nextId++, customer_id: cid, type: 'home', region_id: 1, district_id: 1, address: 'Toshkent sh., Amir Temur ko\'chasi, 1' },
  ]
  customerCards[cid] = [
    { id: nextId++, customer_id: cid, type: 'humo', number: '9860000011112222', holder_name: 'CUSTOMER NAME', expiry: '12/28' },
  ]
  customerPhones[cid] = [
    { id: nextId++, customer_id: cid, type: 'main', phone: '+998901234567', is_verified: true },
  ]
})

function calcSchedule(amount: number, rate: number, term: number, initial: number = 0) {
  const principal = amount - initial
  const monthlyRate = rate / 100 / 12
  const monthlyPayment = monthlyRate > 0
    ? (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -term))
    : principal / term
  const schedule = []
  let remaining = principal
  for (let m = 1; m <= term; m++) {
    const interest = remaining * monthlyRate
    const principalPart = monthlyPayment - interest
    remaining -= principalPart
    schedule.push({
      month: m,
      payment: Math.round(monthlyPayment),
      principal: Math.round(principalPart),
      interest: Math.round(interest),
      remaining: Math.max(0, Math.round(remaining)),
    })
  }
  const total = Math.round(monthlyPayment * term)
  return { monthly_payment: Math.round(monthlyPayment), total_amount: total, total_interest: total - principal, schedule }
}

const routes: MockRoute[] = [
  // ========== AUTH ==========
  { method: 'POST', pattern: /^\/login$/, handler: () => wrapSingle({ token: `mock-${Date.now()}` }) },
  { method: 'POST', pattern: /^\/logout$/, handler: () => wrapSingle(true) },

  // ========== PROFILE ==========
  { method: 'GET', pattern: /^\/profile\/me$/, handler: () => wrapSingle(mockProfile) },
  { method: 'PUT', pattern: /^\/profile\/me$/, handler: (_p, data) => { Object.assign(mockProfile as any, data); return wrapSingle(mockProfile) } },
  { method: 'POST', pattern: /^\/profile\/change-password$/, handler: () => wrapSingle(true, 'Password changed') },
  { method: 'GET', pattern: /^\/profile\/logs$/, handler: (_p, _d, query) => {
    const owned = (mockLogs as any[]).filter((l: any) => l.user?.id === 1)
    const items = owned.map((l: any) => ({ ...l, action: l.event || 'action', ip: l.ip, device: l.device }))
    const r = paginate(items, query, ['action', 'ip'])
    return wrapList(r.data, r.total)
  } },

  // ========== BRANCHES (Management) ==========
  { method: 'GET', pattern: /^\/management\/branches$/, handler: (_p, _d, query) => {
    const r = paginate(mockBranches as any[], query, ['name', 'address', 'inn'])
    return wrapList(r.data, r.total)
  } },
  { method: 'GET', pattern: /^\/management\/branches\/(\d+)$/, handler: (params) => {
    const item = (mockBranches as any[]).find((b: any) => b.id === Number(params['1']))
    return wrapSingle(item || mockBranches[0])
  } },
  { method: 'POST', pattern: /^\/management\/branches$/, handler: (_p, data) => {
    const item = { id: ++nextId, ...data, created_at: now(), updated_at: now() }
    ;(mockBranches as any[]).push(item)
    return wrapSingle(item)
  } },
  { method: 'PUT', pattern: /^\/management\/branches\/(\d+)$/, handler: (params, data) => {
    const idx = (mockBranches as any[]).findIndex((b: any) => b.id === Number(params['1']))
    if (idx !== -1) Object.assign(mockBranches[idx], data, { updated_at: now() })
    return wrapSingle(mockBranches[idx] || data)
  } },
  { method: 'DELETE', pattern: /^\/management\/branches$/, handler: (_p, data) => {
    const ids = (data?.id || []) as number[]
    ids.forEach((id) => {
      const i = (mockBranches as any[]).findIndex((b: any) => b.id === id)
      if (i !== -1) mockBranches.splice(i, 1)
    })
    return wrapSingle(true)
  } },

  // ========== USERS ==========
  { method: 'GET', pattern: /^\/management\/users$/, handler: (_p, _d, query) => {
    const items = (mockUsers as any[]).map(normalizeUser)
    const r = paginate(items, query, ['username', 'first_name', 'last_name', 'phone', 'email'])
    return wrapList(r.data, r.total)
  } },
  { method: 'GET', pattern: /^\/management\/users\/(\d+)$/, handler: (params) => {
    const item = (mockUsers as any[]).find((u: any) => u.id === Number(params['1']))
    return wrapSingle(normalizeUser(item || mockUsers[0]))
  } },
  { method: 'POST', pattern: /^\/management\/users$/, handler: (_p, data) => {
    const item = { id: ++nextId, ...data, created_at: now() }
    ;(mockUsers as any[]).push(item)
    return wrapSingle(item)
  } },
  { method: 'PUT', pattern: /^\/management\/users\/(\d+)$/, handler: (params, data) => {
    const idx = (mockUsers as any[]).findIndex((u: any) => u.id === Number(params['1']))
    if (idx !== -1) Object.assign(mockUsers[idx], data)
    return wrapSingle(mockUsers[idx] || data)
  } },
  { method: 'DELETE', pattern: /^\/management\/users$/, handler: () => wrapSingle(true) },

  // ========== ROLES ==========
  { method: 'GET', pattern: /^\/management\/roles$/, handler: (_p, _d, query) => {
    const r = paginate(mockRoles as any[], query, ['name', 'description'])
    return wrapList(r.data, r.total)
  } },
  { method: 'GET', pattern: /^\/management\/roles\/(\d+)$/, handler: (params) => {
    const item = (mockRoles as any[]).find((r: any) => r.id === Number(params['1']))
    return wrapSingle(item || mockRoles[0])
  } },
  { method: 'POST', pattern: /^\/management\/roles$/, handler: (_p, data) => {
    const item = { id: ++nextId, ...data, created_at: now() }
    ;(mockRoles as any[]).push(item)
    return wrapSingle(item)
  } },
  { method: 'PUT', pattern: /^\/management\/roles\/(\d+)$/, handler: (params, data) => {
    const idx = (mockRoles as any[]).findIndex((r: any) => r.id === Number(params['1']))
    if (idx !== -1) Object.assign(mockRoles[idx], data)
    return wrapSingle(mockRoles[idx] || data)
  } },
  { method: 'DELETE', pattern: /^\/management\/roles$/, handler: () => wrapSingle(true) },

  // ========== ACTIVITY LOGS ==========
  { method: 'GET', pattern: /^\/management\/logs$/, handler: (_p, _d, query) => {
    const items = (mockLogs as any[]).map((l: any) => ({
      id: l.id,
      username: l.user?.username || 'system',
      action: l.event || 'action',
      ip: l.ip,
      device: l.device,
      created_at: l.created_at,
    }))
    const r = paginate(items, query, ['username', 'action', 'ip'])
    return wrapList(r.data, r.total)
  } },

  // ========== CUSTOMERS ==========
  { method: 'GET', pattern: /^\/customers$/, handler: (_p, _d, query) => {
    const items = (mockCustomers as any[]).map(normalizeCustomer)
    const r = paginate(items, query, ['first_name', 'last_name', 'phone', 'passport_pinfl', 'passport_number'])
    return wrapList(r.data, r.total)
  } },
  { method: 'GET', pattern: /^\/customers\/(\d+)$/, handler: (params) => {
    const item = (mockCustomers as any[]).find((c: any) => c.id === Number(params['1']))
    return wrapSingle(normalizeCustomer(item || mockCustomers[0]))
  } },
  { method: 'POST', pattern: /^\/customers$/, handler: (_p, data) => {
    const item = { id: ++nextId, ...data, created_at: now() }
    ;(mockCustomers as any[]).push(item)
    return wrapSingle(item)
  } },
  { method: 'PUT', pattern: /^\/customers\/(\d+)$/, handler: (params, data) => {
    const idx = (mockCustomers as any[]).findIndex((c: any) => c.id === Number(params['1']))
    if (idx !== -1) Object.assign(mockCustomers[idx], data)
    return wrapSingle(mockCustomers[idx] || data)
  } },
  { method: 'DELETE', pattern: /^\/customers$/, handler: () => wrapSingle(true) },
  { method: 'GET', pattern: /^\/customers\/passport-info$/, handler: (_p, _d, query) => {
    return wrapSingle({
      first_name: 'Иван', last_name: 'Иванов', middle_name: 'Иванович',
      passport_serial: query?.serial || 'AA', passport_number: query?.number || '1234567',
      passport_pinfl: '12345678901234', birth_date: query?.birth_date || '1990-01-01',
      gender: 1, address: 'Toshkent sh., kv. 12',
    })
  } },

  // Customer sub-resources
  { method: 'GET', pattern: /^\/customers\/(\d+)\/addresses$/, handler: (params, _d, query) => {
    const cid = Number(params['1']); const items = customerAddresses[cid] || []
    const r = paginate(items, query, ['address', 'type'])
    return wrapList(r.data, r.total)
  } },
  { method: 'POST', pattern: /^\/customers\/(\d+)\/addresses$/, handler: (params, data) => {
    const cid = Number(params['1']); const item = { id: ++nextId, customer_id: cid, ...data }
    customerAddresses[cid] = customerAddresses[cid] || []; customerAddresses[cid].push(item)
    return wrapSingle(item)
  } },
  { method: 'PUT', pattern: /^\/customers\/(\d+)\/addresses\/(\d+)$/, handler: (params, data) => {
    const cid = Number(params['1']); const aid = Number(params['2'])
    const idx = (customerAddresses[cid] || []).findIndex((a) => a.id === aid)
    if (idx !== -1) Object.assign(customerAddresses[cid][idx], data)
    return wrapSingle(customerAddresses[cid]?.[idx] || data)
  } },
  { method: 'DELETE', pattern: /^\/customers\/(\d+)\/addresses$/, handler: (params, data) => {
    const cid = Number(params['1']); const ids = (data?.id || []) as number[]
    if (customerAddresses[cid]) customerAddresses[cid] = customerAddresses[cid].filter((a) => !ids.includes(a.id))
    return wrapSingle(true)
  } },

  { method: 'GET', pattern: /^\/customers\/(\d+)\/cards$/, handler: (params, _d, query) => {
    const cid = Number(params['1']); const items = customerCards[cid] || []
    const r = paginate(items, query, ['number', 'holder_name'])
    return wrapList(r.data, r.total)
  } },
  { method: 'POST', pattern: /^\/customers\/(\d+)\/cards$/, handler: (params, data) => {
    const cid = Number(params['1']); const item = { id: ++nextId, customer_id: cid, ...data }
    customerCards[cid] = customerCards[cid] || []; customerCards[cid].push(item)
    return wrapSingle(item)
  } },
  { method: 'PUT', pattern: /^\/customers\/(\d+)\/cards\/(\d+)$/, handler: (params, data) => {
    const cid = Number(params['1']); const aid = Number(params['2'])
    const idx = (customerCards[cid] || []).findIndex((a) => a.id === aid)
    if (idx !== -1) Object.assign(customerCards[cid][idx], data)
    return wrapSingle(customerCards[cid]?.[idx] || data)
  } },
  { method: 'DELETE', pattern: /^\/customers\/(\d+)\/cards$/, handler: (params, data) => {
    const cid = Number(params['1']); const ids = (data?.id || []) as number[]
    if (customerCards[cid]) customerCards[cid] = customerCards[cid].filter((c) => !ids.includes(c.id))
    return wrapSingle(true)
  } },

  { method: 'GET', pattern: /^\/customers\/(\d+)\/phones$/, handler: (params, _d, query) => {
    const cid = Number(params['1']); const items = customerPhones[cid] || []
    const r = paginate(items, query, ['phone', 'type'])
    return wrapList(r.data, r.total)
  } },
  { method: 'POST', pattern: /^\/customers\/(\d+)\/phones$/, handler: (params, data) => {
    const cid = Number(params['1']); const item = { id: ++nextId, customer_id: cid, ...data }
    customerPhones[cid] = customerPhones[cid] || []; customerPhones[cid].push(item)
    return wrapSingle(item)
  } },
  { method: 'PUT', pattern: /^\/customers\/(\d+)\/phones\/(\d+)$/, handler: (params, data) => {
    const cid = Number(params['1']); const aid = Number(params['2'])
    const idx = (customerPhones[cid] || []).findIndex((a) => a.id === aid)
    if (idx !== -1) Object.assign(customerPhones[cid][idx], data)
    return wrapSingle(customerPhones[cid]?.[idx] || data)
  } },
  { method: 'DELETE', pattern: /^\/customers\/(\d+)\/phones$/, handler: (params, data) => {
    const cid = Number(params['1']); const ids = (data?.id || []) as number[]
    if (customerPhones[cid]) customerPhones[cid] = customerPhones[cid].filter((p) => !ids.includes(p.id))
    return wrapSingle(true)
  } },

  // ========== TARIFFS ==========
  { method: 'GET', pattern: /^\/installments\/tariffs$/, handler: (_p, _d, query) => {
    const r = paginate(mockTariffs as any[], query, ['name', 'description'])
    return wrapList(r.data.map(normalizeTariff), r.total)
  } },
  { method: 'GET', pattern: /^\/installments\/tariffs\/(\d+)$/, handler: (params) => {
    const item = (mockTariffs as any[]).find((t: any) => t.id === Number(params['1']))
    return wrapSingle(normalizeTariff(item || mockTariffs[0]))
  } },
  { method: 'POST', pattern: /^\/installments\/tariffs$/, handler: (_p, data) => {
    const item = { id: ++nextId, ...data, created_at: now() }
    ;(mockTariffs as any[]).push(item)
    return wrapSingle(item)
  } },
  { method: 'PUT', pattern: /^\/installments\/tariffs\/(\d+)$/, handler: (params, data) => {
    const idx = (mockTariffs as any[]).findIndex((t: any) => t.id === Number(params['1']))
    if (idx !== -1) Object.assign(mockTariffs[idx], data)
    return wrapSingle(mockTariffs[idx] || data)
  } },
  { method: 'DELETE', pattern: /^\/installments\/tariffs$/, handler: () => wrapSingle(true) },

  // ========== TRANSACTION TYPES ==========
  { method: 'GET', pattern: /^\/installments\/transaction-types$/, handler: (_p, _d, query) => {
    const r = paginate(mockTransactionTypes as any[], query, ['name', 'code'])
    return wrapList(r.data, r.total)
  } },
  { method: 'GET', pattern: /^\/installments\/transaction-types\/(\d+)$/, handler: (params) => {
    const item = (mockTransactionTypes as any[]).find((t: any) => t.id === Number(params['1']))
    return wrapSingle(item || mockTransactionTypes[0])
  } },
  { method: 'POST', pattern: /^\/installments\/transaction-types$/, handler: (_p, data) => {
    const item = { id: ++nextId, ...data }
    ;(mockTransactionTypes as any[]).push(item)
    return wrapSingle(item)
  } },
  { method: 'PUT', pattern: /^\/installments\/transaction-types\/(\d+)$/, handler: (params, data) => {
    const idx = (mockTransactionTypes as any[]).findIndex((t: any) => t.id === Number(params['1']))
    if (idx !== -1) Object.assign(mockTransactionTypes[idx], data)
    return wrapSingle(mockTransactionTypes[idx] || data)
  } },
  { method: 'DELETE', pattern: /^\/installments\/transaction-types$/, handler: () => wrapSingle(true) },

  // ========== CALCULATOR ==========
  { method: 'POST', pattern: /^\/installments\/calculate$/, handler: (_p, data) => {
    const tariff = (mockTariffs as any[]).find((t: any) => t.id === data?.tariff_id) || mockTariffs[0]
    const result = calcSchedule(data?.amount || 0, (tariff as any)?.interest_rate || 24, data?.term || 6, data?.initial_payment || 0)
    return wrapSingle(result)
  } },

  // ========== INSTALLMENTS ==========
  { method: 'GET', pattern: /^\/installments$/, handler: (_p, _d, query) => {
    const items = (mockInstallments as any[]).map(normalizeInstallment)
    const r = paginate(items, query, ['customer_name', 'tariff_name'])
    return wrapList(r.data, r.total)
  } },
  { method: 'GET', pattern: /^\/installments\/(\d+)$/, handler: (params) => {
    const item = (mockInstallments as any[]).find((it: any) => it.id === Number(params['1']))
    return wrapSingle(normalizeInstallment(item || mockInstallments[0]))
  } },
  { method: 'POST', pattern: /^\/installments$/, handler: (_p, data) => {
    const tariff = (mockTariffs as any[]).find((t: any) => t.id === data?.tariff_id) || mockTariffs[0]
    const calc = calcSchedule(data?.amount || 0, (tariff as any)?.interest_rate || 24, data?.term || 6, data?.initial_payment || 0)
    const item = { id: ++nextId, ...data, status: 'pending', monthly_payment: calc.monthly_payment, total_amount: calc.total_amount, created_at: now() }
    ;(mockInstallments as any[]).push(item)
    return wrapSingle(item)
  } },
  { method: 'PUT', pattern: /^\/installments\/(\d+)$/, handler: (params, data) => {
    const idx = (mockInstallments as any[]).findIndex((it: any) => it.id === Number(params['1']))
    if (idx !== -1) Object.assign(mockInstallments[idx], data)
    return wrapSingle(mockInstallments[idx] || data)
  } },
  { method: 'DELETE', pattern: /^\/installments$/, handler: () => wrapSingle(true) },

  // Installment state transitions
  { method: 'POST', pattern: /^\/installments\/(\d+)\/start$/, handler: (params) => {
    const i = (mockInstallments as any[]).find((it: any) => it.id === Number(params['1']))
    if (i) { i.status = 'active'; i.started_at = now() }
    return wrapSingle(true)
  } },
  { method: 'POST', pattern: /^\/installments\/(\d+)\/cancel$/, handler: (params) => {
    const i = (mockInstallments as any[]).find((it: any) => it.id === Number(params['1']))
    if (i) i.status = 'cancelled'
    return wrapSingle(true)
  } },
  { method: 'POST', pattern: /^\/installments\/(\d+)\/freeze$/, handler: (params) => {
    const i = (mockInstallments as any[]).find((it: any) => it.id === Number(params['1']))
    if (i) i.status = 'frozen'
    return wrapSingle(true)
  } },
  { method: 'POST', pattern: /^\/installments\/(\d+)\/finish$/, handler: (params) => {
    const i = (mockInstallments as any[]).find((it: any) => it.id === Number(params['1']))
    if (i) { i.status = 'finished'; i.finished_at = now() }
    return wrapSingle(true)
  } },

  // Installment sub-resources: transactions
  { method: 'GET', pattern: /^\/installments\/(\d+)\/transactions$/, handler: (params, _d, query) => {
    const iid = Number(params['1'])
    if (!installmentTransactions[iid]) {
      installmentTransactions[iid] = (mockTransactions as any[]).slice(0, 3).map((t: any, i: number) => ({
        ...t, id: nextId + i, installment_id: iid, type_name: (mockTransactionTypes[0] as any)?.name || 'Cash',
      }))
    }
    const r = paginate(installmentTransactions[iid], query, ['comment', 'type_name'])
    return wrapList(r.data, r.total)
  } },
  { method: 'POST', pattern: /^\/installments\/(\d+)\/transactions$/, handler: (params, data) => {
    const iid = Number(params['1'])
    const type = (mockTransactionTypes as any[]).find((t: any) => t.id === data?.type_id)
    const item = { id: ++nextId, installment_id: iid, ...data, type_name: type?.name || '', created_at: now() }
    installmentTransactions[iid] = installmentTransactions[iid] || []
    installmentTransactions[iid].push(item)
    return wrapSingle(item)
  } },
  { method: 'DELETE', pattern: /^\/installments\/(\d+)\/transactions$/, handler: (params, data) => {
    const iid = Number(params['1']); const ids = (data?.id || []) as number[]
    if (installmentTransactions[iid]) installmentTransactions[iid] = installmentTransactions[iid].filter((t) => !ids.includes(t.id))
    return wrapSingle(true)
  } },

  // Guarantors
  { method: 'GET', pattern: /^\/installments\/(\d+)\/guarantors$/, handler: (params, _d, query) => {
    const iid = Number(params['1']); const items = installmentGuarantors[iid] || []
    const r = paginate(items, query, ['full_name', 'phone'])
    return wrapList(r.data, r.total)
  } },
  { method: 'POST', pattern: /^\/installments\/(\d+)\/guarantors$/, handler: (params, data) => {
    const iid = Number(params['1']); const item = { id: ++nextId, installment_id: iid, ...data }
    installmentGuarantors[iid] = installmentGuarantors[iid] || []; installmentGuarantors[iid].push(item)
    return wrapSingle(item)
  } },
  { method: 'PUT', pattern: /^\/installments\/(\d+)\/guarantors\/(\d+)$/, handler: (params, data) => {
    const iid = Number(params['1']); const gid = Number(params['2'])
    const idx = (installmentGuarantors[iid] || []).findIndex((g) => g.id === gid)
    if (idx !== -1) Object.assign(installmentGuarantors[iid][idx], data)
    return wrapSingle(installmentGuarantors[iid]?.[idx] || data)
  } },
  { method: 'DELETE', pattern: /^\/installments\/(\d+)\/guarantors$/, handler: (params, data) => {
    const iid = Number(params['1']); const ids = (data?.id || []) as number[]
    if (installmentGuarantors[iid]) installmentGuarantors[iid] = installmentGuarantors[iid].filter((g) => !ids.includes(g.id))
    return wrapSingle(true)
  } },

  // Comments
  { method: 'GET', pattern: /^\/installments\/(\d+)\/comments$/, handler: (params, _d, query) => {
    const iid = Number(params['1']); const items = installmentComments[iid] || []
    const r = paginate(items, query, ['text', 'author'])
    return wrapList(r.data, r.total)
  } },
  { method: 'POST', pattern: /^\/installments\/(\d+)\/comments$/, handler: (params, data) => {
    const iid = Number(params['1']); const item = { id: ++nextId, installment_id: iid, ...data, author: 'admin', created_at: now() }
    installmentComments[iid] = installmentComments[iid] || []; installmentComments[iid].push(item)
    return wrapSingle(item)
  } },
  { method: 'PUT', pattern: /^\/installments\/(\d+)\/comments\/(\d+)$/, handler: (params, data) => {
    const iid = Number(params['1']); const cid = Number(params['2'])
    const idx = (installmentComments[iid] || []).findIndex((c) => c.id === cid)
    if (idx !== -1) Object.assign(installmentComments[iid][idx], data)
    return wrapSingle(installmentComments[iid]?.[idx] || data)
  } },
  { method: 'DELETE', pattern: /^\/installments\/(\d+)\/comments$/, handler: (params, data) => {
    const iid = Number(params['1']); const ids = (data?.id || []) as number[]
    if (installmentComments[iid]) installmentComments[iid] = installmentComments[iid].filter((c) => !ids.includes(c.id))
    return wrapSingle(true)
  } },

  // Documents
  { method: 'GET', pattern: /^\/installments\/(\d+)\/documents$/, handler: (params, _d, query) => {
    const iid = Number(params['1']); const items = installmentDocuments[iid] || []
    const r = paginate(items, query, ['name'])
    return wrapList(r.data, r.total)
  } },
  { method: 'DELETE', pattern: /^\/installments\/(\d+)\/documents$/, handler: (params, data) => {
    const iid = Number(params['1']); const ids = (data?.id || []) as number[]
    if (installmentDocuments[iid]) installmentDocuments[iid] = installmentDocuments[iid].filter((d) => !ids.includes(d.id))
    return wrapSingle(true)
  } },

  // ========== SCORING ==========
  // Generic helper for scoring create
  ...(() => {
    const scoringEndpoints: Array<{ name: string; data: any[]; sampleResponse: any }> = [
      { name: 'credit-history', data: mockCreditHistory as any[], sampleResponse: (mockCreditHistory as any[])[0]?.response },
      { name: 'humo', data: mockHumo as any[], sampleResponse: (mockHumo as any[])[0]?.response },
      { name: 'uzcard', data: mockUzcard as any[], sampleResponse: (mockUzcard as any[])[0]?.response },
      { name: 'inps-history', data: mockInpsHistory as any[], sampleResponse: (mockInpsHistory as any[])[0]?.response },
      { name: 'pension-info', data: mockPensionInfo as any[], sampleResponse: (mockPensionInfo as any[])[0]?.response },
      { name: 'mib', data: mockMib as any[], sampleResponse: (mockMib as any[])[0]?.response || { records: [] } },
      { name: 'tax', data: mockTax as any[], sampleResponse: (mockTax as any[])[0]?.response || { total_income: 0 } },
    ]
    const routes: MockRoute[] = []
    scoringEndpoints.forEach(({ name, data, sampleResponse }) => {
      const base = `\\/scoring\\/${name.replace(/-/g, '\\-')}`
      routes.push(
        { method: 'GET', pattern: new RegExp(`^${base}$`), handler: (_p, _d, query) => {
          const normalized = data.map(normalizeScoring)
          const r = paginate(normalized, query, ['customer_name'])
          return wrapList(r.data, r.total)
        } },
        { method: 'GET', pattern: new RegExp(`^${base}\\/(\\d+)$`), handler: (params) => {
          const item = data.find((x: any) => x.id === Number(params['1']))
          return wrapSingle(normalizeScoring(item || data[0]))
        } },
        { method: 'POST', pattern: new RegExp(`^${base}$`), handler: (_p, body) => {
          const item = { id: ++nextId, status: 'success', request: body, response: sampleResponse, created_at: now() }
          data.push(item as any)
          return wrapSingle(normalizeScoring(item))
        } },
        { method: 'DELETE', pattern: new RegExp(`^${base}$`), handler: () => wrapSingle(true) }
      )
    })
    return routes
  })(),
]

function parseQueryParams(url: string): Record<string, string> {
  const q: Record<string, string> = {}
  const idx = url.indexOf('?')
  if (idx === -1) return q
  new URLSearchParams(url.slice(idx + 1)).forEach((v, k) => { q[k] = v })
  return q
}

function matchRoute(method: string, url: string) {
  let clean = url.replace(/^https?:\/\/[^/]+/, '').replace(/\/api\/v1\/?/, '/')
  const query = parseQueryParams(clean)
  clean = clean.split('?')[0]
  if (clean.length > 1 && clean.endsWith('/')) clean = clean.slice(0, -1)
  if (!clean.startsWith('/')) clean = `/${clean}`

  for (const route of routes) {
    if (route.method !== method.toUpperCase()) continue
    const m = clean.match(route.pattern)
    if (m) {
      const params: Record<string, string> = {}
      m.forEach((v, i) => { if (i > 0) params[String(i)] = v })
      return { route, params, query }
    }
  }
  return null
}

export function setupMockInterceptor(axiosInstance: any) {
  axiosInstance.interceptors.request.use((config: any) => {
    const method = (config.method || 'GET').toUpperCase()
    const url = config.url || ''
    const matched = matchRoute(method, url)

    if (matched) {
      config.adapter = () =>
        new Promise((resolve) => {
          const delay = Math.floor(Math.random() * 150) + 80
          setTimeout(() => {
            const responseData = matched.route.handler(
              matched.params,
              config.data ? (typeof config.data === 'string' ? JSON.parse(config.data) : config.data) : undefined,
              { ...matched.query, ...config.params }
            )
            resolve({ data: responseData, status: 200, statusText: 'OK', headers: { 'content-type': 'application/json' }, config })
          }, delay)
        })
    } else {
      console.warn(`[Mock] No route: ${method} ${url}`)
      config.adapter = () =>
        new Promise((resolve) => {
          resolve({ data: { data: [], meta: { total: 0, per_page: 10 } }, status: 200, statusText: 'OK', headers: {}, config })
        })
    }

    return config
  })

  console.log('%c[Mock API] activated', 'color: #2563eb; font-weight: 600')
}
