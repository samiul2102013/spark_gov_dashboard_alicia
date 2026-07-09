import { useQuery } from '@tanstack/react-query'
import { getInfrastructureList, getInfrastructureDetail } from '@/data/infrastructure'
import { dashboardKeys } from './keys'
import type { PaginatedResponse, AdminHubList, AdminHubDetail } from '@/types'

export function useInfrastructureList(page: number, limit: number, search?: string) {
    return useQuery<PaginatedResponse<AdminHubList>, Error>({
        queryKey: dashboardKeys.infrastructureList(page, limit, search),
        queryFn: () => getInfrastructureList({ page, limit, search }),
    })
}

export function useInfrastructureDetail(id: number) {
    return useQuery<AdminHubDetail, Error>({
        queryKey: dashboardKeys.infrastructureDetail(id),
        queryFn: () => getInfrastructureDetail(id),
        enabled: !!id,
    })
}
