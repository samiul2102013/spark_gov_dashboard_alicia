import { client, toQuery } from './client'
import type { PaginatedResponse, AdminHubList, AdminHubDetail, BackendResponse } from '@/types'

export async function getInfrastructureList(params: { 
    page: number
    limit: number
    search?: string
}): Promise<PaginatedResponse<AdminHubList>> {
    const query = toQuery(params)
    const response = await client<PaginatedResponse<AdminHubList>>(`/gov/infrastructure/${query}`)
    return response
}

export async function getInfrastructureDetail(id: number): Promise<AdminHubDetail> {
    const response = await client<BackendResponse<AdminHubDetail>>(`/gov/infrastructure/${id}/`)
    return response.data
}
