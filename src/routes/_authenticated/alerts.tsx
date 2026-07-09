import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useState, useEffect, lazy, Suspense } from 'react'
import { z } from 'zod'
import { MapPin, Clock, ArrowRight, Waves, VolumeX, BatteryWarning, TriangleAlert, BriefcaseMedical } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { PageHeader } from '@/components/sections/page-header'
import { DataTableFooter } from '@/components/ui/data-table'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { useAlerts } from '@/hooks/useAlerts'
import type { Alert } from '@/types'

const MapboxLiveMap = lazy(() => import('@/components/sections/mapbox-live-map').then(m => ({ default: m.MapboxLiveMap })))

type Filter = 'All' | 'Silence' | 'Hazard' | 'Medical' | 'Infrastructure'
const FILTERS: Filter[] = ['All', 'Silence', 'Hazard', 'Medical', 'Infrastructure']

const searchSchema = z.object({
    page: z.number().optional(),
    limit: z.number().optional(),
    filter: z.enum(['All', 'Silence', 'Hazard', 'Medical', 'Infrastructure']).optional(),
    search: z.string().optional(),
})

export const Route = createFileRoute('/_authenticated/alerts')({
    validateSearch: searchSchema,
    component: AlertsPage,
})

function getAlertConfig(category: string) {
    const cat = category.toLowerCase()
    if (cat.includes('flood') || cat.includes('water')) return { icon: Waves, color: '#30a2f3', bg: '#30a2f320' }
    if (cat.includes('silence')) return { icon: VolumeX, color: '#fe5252', bg: '#fe525220', titleColor: '#fe5252' }
    if (cat.includes('battery')) return { icon: BatteryWarning, color: '#008a00', bg: '#008a0020' }
    if (cat.includes('medical')) return { icon: BriefcaseMedical, color: '#dc2626', bg: '#dc262620', titleColor: '#dc2626' }
    return { icon: TriangleAlert, color: '#febd09', bg: '#febd0920' } // default warning
}

function AlertCard({ alert, isSelected, onClick }: { alert: Alert; isSelected: boolean; onClick: () => void }) {
    const config = getAlertConfig(alert.category)
    const Icon = config.icon

    return (
        <Card
            className={cn('cursor-pointer transition-all py-3 hover:bg-muted/50', isSelected && 'ring-2 ring-primary bg-muted/50')}
            onClick={onClick}
        >
            <CardContent className="flex flex-col md:flex-row items-start md:items-center justify-between py-0">
                <div className="flex gap-4 items-center flex-1 min-w-0">
                    <div
                        className="size-12 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: config.bg, color: config.color }}
                    >
                        <Icon className="size-6" />
                    </div>
                    <div className="flex flex-col gap-1 min-w-0 flex-1">
                        <p className="font-semibold text-lg truncate capitalize" style={{ color: config.titleColor || 'black' }}>
                            {alert.category}
                        </p>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-muted-foreground text-sm">
                            <div className="flex items-center gap-1.5 min-w-0">
                                <MapPin className="size-4 shrink-0" />
                                <span className="truncate">{alert.hub_name || 'Unknown Location'}</span>
                            </div>
                            <div className="hidden sm:block text-muted-foreground/30">•</div>
                            <div className="flex items-center gap-1.5 shrink-0">
                                <Clock className="size-4" />
                                <span>{new Date(alert.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-4 shrink-0 md:border-l md:pl-6">
                    <div className="flex flex-col items-end">
                        <p className="text-xs font-medium text-muted-foreground">SEVERITY</p>
                        <p className="font-semibold text-xl">Lvl {alert.severity}</p>
                    </div>
                    <ArrowRight className="size-6 text-muted-foreground hidden md:block" />
                </div>
            </CardContent>
        </Card>
    )
}

function AlertsPage() {
    const { page = 1, limit = 5, filter = 'All', search } = Route.useSearch()
    const navigate = useNavigate({ from: Route.fullPath })
    const [selectedAlertId, setSelectedAlertId] = useState(1)
    const [localSearch, setLocalSearch] = useState(search || '')

    useEffect(() => {
        setLocalSearch(search || '')
    }, [search])

    useEffect(() => {
        const handler = setTimeout(() => {
            if (localSearch !== (search || '')) {
                navigate({
                    search: (prev) => ({
                        ...prev,
                        search: localSearch ? localSearch : undefined,
                        page: 1,
                    }),
                    replace: true,
                })
            }
        }, 300)
        return () => clearTimeout(handler)
    }, [localSearch, navigate, search])

    const { data: alertsData, isLoading } = useAlerts({ page, limit, status: 'active', search })
    const alerts = alertsData?.results || []

    // Filter alerts (frontend only, since backend lacks category filter)
    const filteredAlerts =
        filter === 'All'
            ? alerts
            : alerts.filter((a) => {
                  const cat = a.category.toLowerCase()
                  if (filter === 'Silence') return cat.includes('silence')
                  if (filter === 'Hazard') return cat.includes('flood') || cat.includes('water') || cat.includes('warning')
                  if (filter === 'Medical') return cat.includes('medical')
                  if (filter === 'Infrastructure') return cat.includes('battery') || cat.includes('silence')
                  return true
              })

    // Filter alerts by query search (frontend fallback overlay)
    const querySearch = (search || '').toLowerCase().trim()
    const currentAlerts = querySearch
        ? filteredAlerts.filter(
              (a) =>
                  a.category.toLowerCase().includes(querySearch) ||
                  (a.hub_name || '').toLowerCase().includes(querySearch) ||
                  (a.description || '').toLowerCase().includes(querySearch) ||
                  (a.reporter_name || '').toLowerCase().includes(querySearch)
          )
        : filteredAlerts

    const selectedAlert = currentAlerts.find((a) => a.id === selectedAlertId) || currentAlerts[0] || null

    return (
        <>
            <PageHeader
                title="Alerts"
                description="Real-time critical incidents & warnings"
                lastUpdated="05:41:15 PM"
                searchValue={localSearch}
                onSearchChange={setLocalSearch}
            />
            {/* Two-column layout */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
                {/* Active Feed */}
                <div className="flex flex-col gap-4 xl:col-span-7">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <h2 className="text-lg font-semibold text-muted-foreground">Active Feed</h2>
                        {/* Filter Tabs */}
                        <ToggleGroup
                            type="single"
                            value={filter}
                            onValueChange={(value) => {
                                if (value) {
                                    navigate({ search: (prev) => ({ ...prev, filter: value as Filter, page: 1 }) })
                                }
                            }}
                            className="inline-flex w-full sm:w-fit h-10 md:h-12 bg-muted p-1.5 rounded-full overflow-x-auto justify-start border-0 gap-0"
                        >
                            {FILTERS.map((f) => (
                                <ToggleGroupItem
                                    key={f}
                                    value={f}
                                    className="rounded-full px-4 md:px-6 h-full text-xs md:text-sm font-medium data-[state=on]:bg-white data-[state=on]:text-primary data-[state=on]:shadow-sm text-muted-foreground transition-all hover:bg-transparent"
                                >
                                    {f}
                                </ToggleGroupItem>
                            ))}
                        </ToggleGroup>
                    </div>

                    {isLoading ? (
                        <div className="text-muted-foreground text-center bg-white rounded-xl shadow-sm text-sm p-4">
                            Loading active alerts...
                        </div>
                    ) : (
                        <>
                            <div className="flex flex-col gap-3">
                                {currentAlerts.map((alert) => (
                                    <AlertCard
                                        key={alert.id}
                                        alert={alert}
                                        isSelected={selectedAlert?.id === alert.id}
                                        onClick={() => setSelectedAlertId(alert.id)}
                                    />
                                ))}
                            </div>
                            <div className="mt-4 bg-white/60 rounded-xl p-3 shadow-sm">
                                <DataTableFooter
                                    page={page}
                                    limit={limit}
                                    total={alertsData?.count || 0}
                                    onPageChange={(newPage) => navigate({ search: (prev) => ({ ...prev, page: newPage }) })}
                                    onLimitChange={(newLimit) => navigate({ search: (prev) => ({ ...prev, limit: newLimit, page: 1 }) })}
                                    limitOptions={[5, 10, 15, 20]}
                                    noun="alerts"
                                />
                            </div>
                        </>
                    )}
                </div>

                {/* Intelligence Brief */}
                <div className="flex flex-col gap-4 xl:col-span-5 sticky">
                    <h2 className="text-lg font-semibold text-muted-foreground">Intelligence Brief</h2>

                    {selectedAlert ? (
                        <Card className="flex flex-col shadow-sm py-3">
                            <CardContent className="flex flex-col gap-3 py-0">
                                {/* Situation Overview */}
                                <div className="flex flex-col gap-3">
                                    <div className="flex flex-col gap-2">
                                        <h3 className="font-semibold text-lg leading-tight capitalize">{selectedAlert.category} Alert</h3>
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <MapPin className="size-5 shrink-0" />
                                            <span className="font-medium text-sm">{selectedAlert.hub_name || 'Unknown Location'}</span>
                                        </div>
                                    </div>

                                    {/* Description */}
                                    <div className="flex flex-col gap-2">
                                        <p className="font-semibold text-muted-foreground tracking-wider text-xs uppercase">Description</p>
                                        <div className="bg-muted/50 rounded-xl p-3">
                                            <p className="text-sm leading-relaxed text-muted-foreground">
                                                {selectedAlert.description || 'No further details provided.'}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Stats */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="bg-muted/50 rounded-xl p-3 flex flex-col gap-1 justify-center">
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <TriangleAlert className="size-5" />
                                                <span className="font-medium">Severity</span>
                                            </div>
                                            <p className="font-bold text-xl">Lvl {selectedAlert.severity}</p>
                                        </div>
                                        <div className="bg-muted/50 rounded-xl p-3 flex flex-col gap-1 justify-center">
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <VolumeX className="size-5" />
                                                <span className="font-medium">Reporter</span>
                                            </div>
                                            <p className="font-medium text-lg truncate">{selectedAlert.reporter_name || 'Anonymous'}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Map */}
                                <div className="relative rounded-xl overflow-hidden aspect-video w-full ring-1 ring-black/5 shadow-sm">
                                    <Suspense fallback={<Skeleton className="w-full h-full min-h-[200px]" />}>
                                        <MapboxLiveMap
                                            className="absolute inset-0 w-full h-full rounded-none"
                                            showControls={false}
                                            showFilters={false}
                                            showLegend={false}
                                            interactive={false}
                                            center={
                                                selectedAlert.longitude && selectedAlert.latitude
                                                    ? [parseFloat(selectedAlert.longitude), parseFloat(selectedAlert.latitude)]
                                                    : undefined
                                            }
                                            zoom={15}
                                            markers={
                                                selectedAlert.longitude && selectedAlert.latitude
                                                    ? [
                                                          {
                                                              id: selectedAlert.id,
                                                              entityType: 'hazard' as const,
                                                              lng: parseFloat(selectedAlert.longitude),
                                                              lat: parseFloat(selectedAlert.latitude),
                                                              type: selectedAlert.category,
                                                              icon: getAlertConfig(selectedAlert.category).icon,
                                                              color: getAlertConfig(selectedAlert.category).color,
                                                              pulse: true,
                                                              size: 'lg' as const,
                                                          },
                                                      ]
                                                    : []
                                            }
                                        />
                                    </Suspense>
                                </div>

                                {/* View in Map button */}
                                <Button asChild className="w-full" size="lg">
                                    <Link
                                        to="/map"
                                        search={{
                                            lat: parseFloat(selectedAlert.latitude || '0'),
                                            lng: parseFloat(selectedAlert.longitude || '0'),
                                            zoom: 15,
                                        }}
                                    >
                                        View in Map
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <Card className="h-75 flex items-center justify-center">
                            <p className="text-muted-foreground">No alert selected or alerts are still loading.</p>
                        </Card>
                    )}
                </div>
            </div>
        </>
    )
}
