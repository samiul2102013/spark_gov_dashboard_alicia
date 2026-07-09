export type BatteryStatus = 'green' | 'yellow' | 'red'
export type SolarStatus = 'none' | 'charging'
export type WifiStatus = 'offline' | 'online'

export interface HubRow {
    id: number
    name: string
    location: string
    status: 'ONLINE' | 'OFFLINE'
    battery: number
    batteryColor: BatteryStatus
    solar: SolarStatus
    wifi: WifiStatus
    lastSync: string
}

export type AdminHubList = AdminHubDetail

export interface AdminHubDetail {
    id: number
    name: string
    location: {
        latitude: number
        longitude: number
        address: string
    }
    status: string
    battery_percentage: number
    solar: {
        input_w: number
        output_w: number
    }
    connectivity: {
        starlink: boolean
    }
    sync: {
        last_sync_at: string
    }
}
