export const dashboardKeys = {
    all: ['dashboard'] as const,
    overview: () => [...dashboardKeys.all, 'overview'] as const,
    map: (filters?: Record<string, any>) => [...dashboardKeys.all, 'map', filters] as const,
    alerts: (filters?: Record<string, any>) => [...dashboardKeys.all, 'alerts', filters] as const,
    infrastructureList: (page: number, limit: number, search?: string) => [...dashboardKeys.all, 'infrastructure', 'list', page, limit, search] as const,
    infrastructureDetail: (id: number) => [...dashboardKeys.all, 'infrastructure', 'detail', id] as const,
    hazards: () => [...dashboardKeys.all, 'hazards'] as const,
    hazardDetail: (id: number) => [...dashboardKeys.all, 'hazards', 'detail', id] as const,
    reports: (page: number, limit: number, hubId?: number) => [...dashboardKeys.all, 'reports', page, limit, hubId] as const,
}

export const authKeys = {
    all: ['auth'] as const,
    profile: () => [...authKeys.all, 'profile'] as const,
}
