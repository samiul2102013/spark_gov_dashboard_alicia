import { useQuery } from '@tanstack/react-query'
import { getReports } from '@/data/reports'
import { dashboardKeys } from './keys'
import type { PaginatedResponse, SituationReport } from '@/types'

export function useReports(page: number, limit: number, hubId?: number) {
    return useQuery<PaginatedResponse<SituationReport>, Error>({
        queryKey: dashboardKeys.reports(page, limit, hubId),
        queryFn: () => getReports({ page, limit, hub_id: hubId }),
    })
}
