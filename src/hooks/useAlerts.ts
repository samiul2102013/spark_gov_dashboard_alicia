import { useQuery } from '@tanstack/react-query'
import { getAlerts } from '@/data/alerts'
import { dashboardKeys } from './keys'
import type { PaginatedResponse, Alert } from '@/types'

interface AlertFilters {
    page: number
    limit: number
    severity?: number
    status?: string
    hub_id?: number
    search?: string
}

export function useAlerts(filters: AlertFilters) {
    return useQuery<PaginatedResponse<Alert>, Error>({
        queryKey: dashboardKeys.alerts(filters),
        queryFn: () => getAlerts(filters),
    })
}
