import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { getDashboardOverview, getDashboardMap } from '@/data/dashboard'
import { dashboardKeys } from './keys'
import type { DashboardOverviewResponse, DashboardMapResponse } from '@/types'
import { getMapConfig, type MapPoint } from '@/lib/maps'

export type DashboardMapData = DashboardMapResponse & { markers: MapPoint[] }

/**
 * Infers the hub category from the hub's name so that `getMapConfig` can
 * return the correct icon / colour. Falls back to "Charging Station" if no
 * keyword matches. Update the patterns here if the backend naming changes.
 */
function inferHubCategory(name: string): string {
    const lower = name.toLowerCase()
    if (lower.includes('shelter') || lower.includes('refuge')) return 'Emergency Shelter'
    if (lower.includes('medical') || lower.includes('clinic') || lower.includes('hospital')) return 'Medical Center'
    if (lower.includes('command') || lower.includes('control')) return 'Command Center'
    return 'Charging Station'
}

export type DashboardOverviewData = DashboardOverviewResponse & {
    checkinData: { time: string; value: number }[]
    hazardData: { name: string; value: number }[]
}

export function useDashboardOverview() {
    return useQuery<DashboardOverviewResponse, Error, DashboardOverviewData>({
        queryKey: dashboardKeys.overview(),
        queryFn: getDashboardOverview,
        select: (data) => {
            const checkinData = (data.checkins_over_time ?? []).map((pt) => ({
                time: pt.bucket.split('-')[0], // use start of bucket as label
                value: pt.count,
            }))

            const hazardData = Object.entries(data.hazard_breakdown ?? {}).map(([key, val]) => ({
                name: key.charAt(0).toUpperCase() + key.slice(1),
                value: val,
            }))

            return { ...data, checkinData, hazardData }
        },
    })
}

export function useDashboardMap(
    bounds?: { lat_min?: number; lat_max?: number; lng_min?: number; lng_max?: number },
    type?: string,
    category?: string
) {
    return useQuery<DashboardMapResponse, Error, DashboardMapData>({
        queryKey: dashboardKeys.map({ bounds, type, category }),
        queryFn: () => getDashboardMap(bounds, type, category),
        placeholderData: keepPreviousData,
        select: (data) => {
            const hubMarkers: MapPoint[] = (data.medical_hubs?.locations ?? []).map((hub) => {
                const category = inferHubCategory(hub.name)
                return {
                    id: hub.id,
                    lat: hub.latitude,
                    lng: hub.longitude,
                    type: category,
                    entityType: 'hub',
                    name: hub.name,
                    ...getMapConfig('hub', category),
                }
            })

            const hazardMarkers: MapPoint[] = (data.hazards ?? []).map((hazard) => {
                const category = hazard.category.charAt(0).toUpperCase() + hazard.category.slice(1)
                return {
                    id: hazard.id,
                    lat: hazard.latitude,
                    lng: hazard.longitude,
                    type: category,
                    entityType: 'hazard',
                    name: hazard.description ? `${category}: ${hazard.description}` : `${category} Incident`,
                    ...getMapConfig('hazard', category),
                }
            })

            const fallMarkers: MapPoint[] = (data.fall_incidents ?? []).map((fall) => {
                return {
                    id: fall.id,
                    lat: fall.latitude,
                    lng: fall.longitude,
                    type: 'Fallen Tree',
                    entityType: 'hazard',
                    name: 'Fallen Tree Blockage',
                    ...getMapConfig('hazard', 'Fallen Tree'),
                }
            })

            const medicalNeedMarkers: MapPoint[] = (data.medical_needs ?? []).map((med) => {
                return {
                    id: med.id,
                    lat: med.latitude,
                    lng: med.longitude,
                    type: 'Medical Emergency',
                    entityType: 'hazard',
                    name: 'Urgent Medical Emergency',
                    ...getMapConfig('hazard', 'Medical Emergency'),
                }
            })

            return {
                ...data,
                markers: [...hubMarkers, ...hazardMarkers, ...fallMarkers, ...medicalNeedMarkers],
            }
        },
    })
}
