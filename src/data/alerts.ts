import { client, toQuery } from './client'
import type { PaginatedResponse, Alert } from '@/types'

export async function getAlerts(params?: {
    page?: number
    limit?: number
    severity?: number
    status?: string
    hub_id?: number
    search?: string
}): Promise<PaginatedResponse<Alert>> {
    const query = params ? toQuery(params) : ''
    const response = await client<PaginatedResponse<Alert>>(`/hazards/${query}`)
    return response
}
