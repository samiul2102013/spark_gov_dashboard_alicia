import { client } from './client'
import type { BackendResponse, HazardDetail } from '@/types'

export async function getHazardDetail(id: number): Promise<HazardDetail> {
    const response = await client<BackendResponse<HazardDetail>>(`/gov/hazards/${id}/`)
    return response.data
}
