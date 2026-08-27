export const queryKeys = {
  expenses: {
    all: ['expenses'] as const,
    list: (filters?: unknown) => ['expenses', 'list', filters] as const,
    detail: (id: string) => ['expenses', 'detail', id] as const,
  },
  revenue: {
    all: ['revenue'] as const,
    list: (filters?: unknown) => ['revenue', 'list', filters] as const,
    detail: (id: string) => ['revenue', 'detail', id] as const,
  },
  categories: { all: ['categories'] as const },
  paymentMethods: { all: ['paymentMethods'] as const },
  suppliers: {
    all: ['suppliers'] as const,
    withSpend: ['suppliers', 'withSpend'] as const,
    detail: (id: string) => ['suppliers', 'detail', id] as const,
  },
  budgets: {
    all: ['budgets'] as const,
    withUsage: ['budgets', 'withUsage'] as const,
    detail: (id: string) => ['budgets', 'detail', id] as const,
  },
  recurring: {
    all: ['recurring'] as const,
    withSchedule: ['recurring', 'withSchedule'] as const,
  },
  inventory: {
    all: ['inventory'] as const,
    withStatus: ['inventory', 'withStatus'] as const,
  },
  users: { all: ['users'] as const },
  dashboard: {
    summary: (period: string) => ['dashboard', 'summary', period] as const,
  },
  reports: {
    report: (type: string, from: string, to: string) => ['reports', type, from, to] as const,
  },
  analytics: {
    momComparison: ['analytics', 'mom'] as const,
    categoryMovers: ['analytics', 'movers'] as const,
    trend: (months: number) => ['analytics', 'trend', months] as const,
  },
  exports: {
    history: ['exports', 'history'] as const,
  },
  backups: {
    history: ['backups', 'history'] as const,
  },
}
