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

export let HUBS: HubRow[] = [
    {
        id: 1,
        name: 'Savanna-la-Mar Primary School',
        location: 'Savanna-la-Mar',
        status: 'OFFLINE',
        battery: 87,
        batteryColor: 'green',
        solar: 'none',
        wifi: 'offline',
        lastSync: '2 min ago',
    },
    {
        id: 2,
        name: 'Frome Community Centre',
        location: 'Frome',
        status: 'OFFLINE',
        battery: 72,
        batteryColor: 'green',
        solar: 'none',
        wifi: 'offline',
        lastSync: '14 min ago',
    },
    {
        id: 3,
        name: 'Petersfield All-Age School',
        location: 'Petersfield',
        status: 'OFFLINE',
        battery: 65,
        batteryColor: 'green',
        solar: 'charging',
        wifi: 'offline',
        lastSync: '50 min ago',
    },
    {
        id: 4,
        name: 'Little London Primary',
        location: 'Little London',
        status: 'ONLINE',
        battery: 45,
        batteryColor: 'yellow',
        solar: 'none',
        wifi: 'online',
        lastSync: '1 hr ago',
    },
    {
        id: 5,
        name: 'Darliston Community Hub',
        location: 'Darliston',
        status: 'ONLINE',
        battery: 20,
        batteryColor: 'yellow',
        solar: 'charging',
        wifi: 'online',
        lastSync: '2 hr ago',
    },
    {
        id: 6,
        name: 'Savanna-la-Mar Primary (Annex)',
        location: 'Savanna-la-Mar',
        status: 'ONLINE',
        battery: 14,
        batteryColor: 'red',
        solar: 'charging',
        wifi: 'online',
        lastSync: '4 hr ago',
    },
    {
        id: 7,
        name: 'Grange Hill High School',
        location: 'Grange Hill',
        status: 'ONLINE',
        battery: 95,
        batteryColor: 'green',
        solar: 'charging',
        wifi: 'online',
        lastSync: '1 min ago',
    },
    {
        id: 8,
        name: 'Negril Community Clinic',
        location: 'Negril',
        status: 'OFFLINE',
        battery: 5,
        batteryColor: 'red',
        solar: 'none',
        wifi: 'offline',
        lastSync: '12 hr ago',
    },
    {
        id: 9,
        name: 'Lucea Town Hall',
        location: 'Lucea',
        status: 'ONLINE',
        battery: 58,
        batteryColor: 'yellow',
        solar: 'charging',
        wifi: 'online',
        lastSync: '30 min ago',
    },
    {
        id: 10,
        name: 'Green Island Library',
        location: 'Green Island',
        status: 'ONLINE',
        battery: 100,
        batteryColor: 'green',
        solar: 'charging',
        wifi: 'online',
        lastSync: 'Just now',
    },
]

export async function fetchHubs(): Promise<HubRow[]> {
    return [...HUBS]
}

export function getHubById(id: number): HubRow | undefined {
    return HUBS.find((h) => h.id === id)
}

export function createHub(data: Omit<HubRow, 'id'>): HubRow {
    const newHub = { id: Date.now(), ...data }
    HUBS = [...HUBS, newHub]
    return newHub
}

export function updateHub(id: number, data: Partial<HubRow>): HubRow | undefined {
    const index = HUBS.findIndex((h) => h.id === id)
    if (index !== -1) {
        HUBS[index] = { ...HUBS[index], ...data }
        return HUBS[index]
    }
    return undefined
}

export function deleteHub(id: number): boolean {
    const initialLength = HUBS.length
    HUBS = HUBS.filter((h) => h.id !== id)
    return HUBS.length !== initialLength
}
