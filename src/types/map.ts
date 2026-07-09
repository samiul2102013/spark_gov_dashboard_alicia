export interface MapPoint {
    id: number
    lng: number
    lat: number
    type: string
    icon: any
    color: string
    pulse: boolean
    size: 'sm' | 'md' | 'lg'
}

export interface UnifiedIncident {
    id: number

    // Map data
    lng: number
    lat: number
    mapType: string

    // Alert data
    alertType: 'flood' | 'silence' | 'battery' | 'warning' | 'medical'
    title: string
    location: string
    time: string
    affected: number | string
}
