import { client, toQuery } from './client'
import type { PaginatedResponse, SituationReport, SituationReportRaw } from '@/types'

export async function getReports(params: { page: number; limit: number; hub_id?: number }): Promise<PaginatedResponse<SituationReport>> {
    const query = toQuery(params)
    const response = await client<PaginatedResponse<SituationReportRaw>>(`/gov/reports/${query}`)
    const raw = response.results ?? []

    const results: SituationReport[] = raw.map((r) => ({
        id: r.id,
        hub_name: r.hub_name || r.title || 'General Report',
        summary: r.summary || r.subtitle || '',
        generated_by: r.generated_by || 'AI',
        is_auto: r.is_auto !== undefined ? r.is_auto : true,
        created_at: r.created_at || r.timestamp || new Date().toISOString(),
        pdf_file: r.pdf_url || null,
    }))

    return {
        count: response.count || results.length,
        next: response.next || null,
        previous: response.previous || null,
        results,
    }
}
