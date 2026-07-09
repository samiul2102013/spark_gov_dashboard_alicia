export interface AlertItem {
    id: number
    type: string
    title: string
    location: string
    time: string
    affected: number | string
    lng: number
    lat: number
}

export const ALERTS: AlertItem[] = []

export function getAlerts() {
    return []
}
export function getAlert(_id: number) {
    return undefined
}
export function createAlert(_data: any) {
    return null
}
export function updateAlert(_id: number, _data: any) {
    return null
}
export function deleteAlert(_id: number) {
    return false
}
