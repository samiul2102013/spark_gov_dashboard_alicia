export interface Alert {
    id: number
    category: string
    severity: number
    status: string
    description: string
    latitude: string
    longitude: string
    hub_name: string
    reporter_name: string
    created_at: string
}

export interface AlertItem {
    id: number
    type: 'flood' | 'silence' | 'battery' | 'warning' | 'medical'
    title: string
    location: string
    time: string
    affected: number | string
    lng: number
    lat: number
}
