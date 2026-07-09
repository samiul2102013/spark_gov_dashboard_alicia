export interface CheckinDataPoint {
    time: string
    value: number
}

export interface HazardDataPoint {
    name: string
    value: number
}

export interface OverviewData {
    checkinData: CheckinDataPoint[]
    hazardData: HazardDataPoint[]
}

export interface DashboardOverviewResponse {
    checkins: {
        total: number
        today: number
        safe: number
        need_assistance: number
    }
    active_hubs: number
    hazard_reports: number
    silent_communications: number
    urgent_flags: {
        medical_roadblocks: number
        flooding: number
    }
    checkins_over_time: {
        bucket: string
        count: number
    }[]
    hazard_breakdown: {
        flooding: number
        fire: number
        medical: number
        [key: string]: number
    }
}

export interface MapHub {
    id: number
    name: string
    latitude: number
    longitude: number
}

export interface MapHazard {
    id: number
    category: string
    latitude: number
    longitude: number
    severity: number
    status: string
    description: string
    created_at: string
}

export interface MapFallIncident {
    id: number
    latitude: number
    longitude: number
    [key: string]: unknown
}

export interface MapMedicalNeed {
    id: number
    latitude: number
    longitude: number
    [key: string]: unknown
}

export interface DashboardMapResponse {
    medical_hubs: {
        count: number
        locations: MapHub[]
    }
    hazards: MapHazard[]
    fall_incidents: MapFallIncident[]
    medical_needs: MapMedicalNeed[]
}
