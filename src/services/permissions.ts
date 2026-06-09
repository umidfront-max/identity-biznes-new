import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

/**
 * Permission enum (string values matched against role.permissions[])
 */
export enum Permission {
  // Branches
  branch_view = 'branch_view',
  branch_create = 'branch_create',
  branch_edit = 'branch_edit',
  branch_delete = 'branch_delete',
  // Users
  user_view = 'user_view',
  user_create = 'user_create',
  user_edit = 'user_edit',
  user_delete = 'user_delete',
  // Roles
  role_view = 'role_view',
  role_create = 'role_create',
  role_edit = 'role_edit',
  role_delete = 'role_delete',
  // Customers
  customer_view = 'customer_view',
  customer_create = 'customer_create',
  customer_edit = 'customer_edit',
  customer_delete = 'customer_delete',
  // Installments
  installment_view = 'installment_view',
  installment_create = 'installment_create',
  installment_edit = 'installment_edit',
  installment_delete = 'installment_delete',
  installment_start = 'installment_start',
  installment_cancel = 'installment_cancel',
  installment_freeze = 'installment_freeze',
  installment_finish = 'installment_finish',
  // Tariffs
  tariff_view = 'tariff_view',
  tariff_create = 'tariff_create',
  tariff_edit = 'tariff_edit',
  tariff_delete = 'tariff_delete',
  // Calculator
  calculate_installment = 'calculate_installment',
  // Scoring
  scoring_credit_history_view = 'scoring_credit_history_view',
  scoring_credit_history_create = 'scoring_credit_history_create',
  scoring_humo_view = 'scoring_humo_view',
  scoring_humo_create = 'scoring_humo_create',
  scoring_uzcard_view = 'scoring_uzcard_view',
  scoring_uzcard_create = 'scoring_uzcard_create',
  scoring_pension_view = 'scoring_pension_info_view',
  scoring_pension_create = 'scoring_pension_info_create',
  scoring_mib_view = 'scoring_mib_info_view',
  scoring_mib_create = 'scoring_mib_info_create',
  scoring_tax_view = 'scoring_tax_info_view',
  scoring_tax_create = 'scoring_tax_info_create',
  scoring_inps_view = 'scoring_inps_history_view',
  scoring_inps_create = 'scoring_inps_history_create',
  // Profile
  profile_edit = 'profile_edit',
  profile_change_password = 'profile_change_password',
  // Activity logs
  activity_log_view = 'activity_log_view_all',
}

/**
 * Composable: check current user permissions
 *
 * Mock user is admin and has 'all' permission, so everything is allowed.
 * In production, the user's role.permissions[] array decides.
 */
export function usePermissions() {
  const auth = useAuthStore()

  const perms = computed<Set<string>>(() => {
    const userPerms = (auth.user as any)?.permissions
    if (!userPerms) return new Set(['all'])
    if (Array.isArray(userPerms)) return new Set<string>(userPerms)
    if (typeof userPerms === 'object') return new Set<string>(Object.keys(userPerms).filter((k) => userPerms[k]))
    return new Set(['all'])
  })

  function hasPerm(p: Permission | string | string[]): boolean {
    const set = perms.value
    if (set.has('all')) return true
    if (Array.isArray(p)) return p.some((x) => set.has(x))
    return set.has(p)
  }

  return { perms, hasPerm }
}
