/** Raw shape returned by GET /api/v1/gov/reports/ */
export interface SituationReportRaw {
    id: number
    title?: string
    subtitle?: string
    timestamp?: string
    pdf_url?: string
    hub_name?: string
    summary?: string
    generated_by?: string
    is_auto?: boolean
    created_at?: string
}

/** UI-friendly shape used throughout the app */
export interface SituationReport {
    id: number
    hub_name: string | null // mapped from title
    summary: string // mapped from subtitle
    generated_by: string // static "AI"
    is_auto: boolean // always true for PDF reports
    created_at: string // mapped from timestamp
    pdf_file: string | null // mapped from pdf_url
}

export interface Report {
    id: number
    time: string
    title: string
    summary: string
    description: string
    stats: {
        totalCheckIns: string
        activeHazards: string
        urgentFlags: string
        silentZones: string
    }
    criticalSignals: string[]
    affectedAreas: string[]
    tacticalInsights: string
}
