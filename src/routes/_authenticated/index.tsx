import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts'
import { MapPin, HeartPulse, TriangleAlert, Waves, AlertTriangle, Users, Activity, VolumeX } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/sections/page-header'
import { StatCard } from '@/components/sections/stat-card'
import { Skeleton } from '@/components/ui/skeleton'
import { lazy, Suspense } from 'react'

const MapboxLiveMap = lazy(() => import('@/components/sections/mapbox-live-map').then(m => ({ default: m.MapboxLiveMap })))
import { useDashboardOverview, useDashboardMap } from '@/hooks/useDashboard'
import { useAlerts } from '@/hooks/useAlerts'

export const Route = createFileRoute('/_authenticated/')({
    component: OverviewPage,
})

function UrgentFlagItem({
    color,
    label,
    location,
    time,
    icon: Icon,
}: {
    color: string
    label: string
    location: string
    time: string
    icon: React.ElementType
}) {
    return (
        <div className="flex items-center justify-between w-full gap-4 px-5 py-3.5 hover:bg-black/5 transition-colors border-b border-slate-50 last:border-0">
            <div className="flex gap-3.5 items-center">
                <div
                    className="size-10 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${color}20`, color: color }}
                >
                    <Icon className="size-5" strokeWidth={2.5} />
                </div>
                <div className="flex flex-col gap-0.5">
                    <p className="font-semibold text-slate-900 text-sm leading-tight">{label}</p>
                    <p className="text-slate-500 text-xs leading-tight max-w-50 truncate" title={location}>
                        {location}
                    </p>
                </div>
            </div>
            <p className="text-slate-400 text-xs font-medium whitespace-nowrap">{time}</p>
        </div>
    )
}

function OverviewPage() {
    const navigate = useNavigate()

    const { data: overviewData, isLoading: isOverviewLoading } = useDashboardOverview()
    const { data: alertsData, isLoading: isAlertsLoading } = useAlerts({ page: 1, limit: 5, status: 'active' })
    const { data: mapData } = useDashboardMap()

    return (
        <>
            <PageHeader title="Overview" description="Real-time disaster monitoring" lastUpdated="05:41:15 PM" />

            {/* Stat cards grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <StatCard
                    label="Residents Checked-in"
                    value={overviewData?.checkins?.today?.toString() || '0'}
                    icon={Users}
                    color="emerald"
                    trend={{ value: '+8.3%', direction: 'up', label: 'vs Last Period' }}
                    isLoading={isOverviewLoading}
                />
                <StatCard
                    label="Urgent Flags"
                    value={overviewData?.hazard_reports?.toString() || '0'}
                    icon={AlertTriangle}
                    color="rose"
                    trend={{ value: '+41%', direction: 'up', label: 'vs Last Period' }}
                    isLoading={isOverviewLoading}
                />
                <StatCard
                    label="Active Hubs"
                    value={overviewData?.active_hubs?.toString() || '0'}
                    icon={Activity}
                    color="blue"
                    trend={{ value: '12.5%', direction: 'up', label: 'vs Last Period' }}
                    isLoading={isOverviewLoading}
                />
                <StatCard
                    label="Hazards Reported"
                    value={((overviewData?.urgent_flags?.medical_roadblocks ?? 0) + (overviewData?.urgent_flags?.flooding ?? 0)).toString()}
                    icon={TriangleAlert}
                    color="amber"
                    trend={{ value: '+22%', direction: 'down', label: 'vs Last Period' }}
                    isLoading={isOverviewLoading}
                />
                <StatCard
                    label="Silent Communities"
                    value={overviewData?.silent_communications?.toString() || '0'}
                    icon={VolumeX}
                    color="slate"
                    isLoading={isOverviewLoading}
                />
            </div>

            {/* Map + Urgent Flags row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 w-full">
                {/* Map card */}
                <Card
                    className="lg:col-span-7 xl:col-span-8 overflow-hidden relative cursor-pointer min-h-[300px] lg:min-h-[400px] group p-0"
                    onClick={() => navigate({ to: '/map' })}
                >
                    <div className="absolute inset-0 z-0 pointer-events-none">
                        <Suspense fallback={<Skeleton className="w-full h-full" />}>
                            <MapboxLiveMap
                                className="w-full h-full rounded-none"
                                showControls={false}
                                showFilters={false}
                                showLegend={false}
                                interactive={false}
                                markers={mapData?.markers || []}
                                autoLocate={true}
                            />
                        </Suspense>
                    </div>
                    <div className="relative z-10 flex h-full flex-col justify-between p-5 md:p-6 pointer-events-none">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex flex-col justify-start bg-white/90 backdrop-blur-sm px-4 py-3 rounded-xl shadow-sm pointer-events-auto transition-transform hover:scale-[1.02]">
                                <p className="text-xs font-medium uppercase tracking-[0.15em] text-slate-500 mb-1">Live Map</p>
                                <h3 className="text-xl font-bold text-slate-900 leading-none">Region overview</h3>
                            </div>
                            <div className="rounded-full bg-white/90 backdrop-blur-sm shadow-sm p-3 text-slate-600 pointer-events-auto transition-transform hover:scale-110">
                                <MapPin className="size-5" />
                            </div>
                        </div>

                        <div className="mt-auto self-center bg-white/90 backdrop-blur-sm px-5 py-2.5 rounded-full shadow-sm flex items-center gap-2 pointer-events-auto opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                            <span className="text-sm font-medium text-slate-700">Tap to open interactive map</span>
                        </div>
                    </div>
                </Card>

                {/* Urgent Flags card */}
                <Card className="lg:col-span-5 xl:col-span-4 overflow-hidden flex flex-col h-100 lg:h-100">
                    <CardHeader className="flex flex-row items-start sm:items-center justify-between border-b border-slate-50 gap-4">
                        <div className="flex flex-col justify-start">
                            <p
                                className="text-xs font-medium uppercase tracking-[0.15em] text-transparent mb-1 select-none"
                                aria-hidden="true"
                            >
                                Status
                            </p>
                            <CardTitle className="text-xl font-bold text-slate-900 leading-none">Urgent Flags</CardTitle>
                        </div>
                        <div
                            className="bg-destructive/30 text-destructive text-xs font-semibold px-3 py-1.5 rounded-full cursor-pointer hover:bg-destructive/40 transition-colors sm:mt-0 mt-2"
                            onClick={() => navigate({ to: '/alerts' })}
                        >
                            {isOverviewLoading ? (
                                <div className="h-4 w-12 bg-destructive/20 animate-pulse rounded" />
                            ) : (
                                `${overviewData?.hazard_reports ?? 0} Active`
                            )}
                        </div>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-y-auto p-0 flex flex-col min-h-0">
                        <div className="flex flex-col">
                            {isAlertsLoading ? (
                                <div className="p-4 text-center text-sm text-muted-foreground">Loading alerts...</div>
                            ) : alertsData?.results?.length ? (
                                alertsData.results.map((alert) => {
                                    let icon = TriangleAlert
                                    let color = '#FEBD09'
                                    const cat = alert.category.toLowerCase()
                                    if (cat.includes('medical')) {
                                        icon = HeartPulse
                                        color = '#DC2626'
                                    } else if (cat.includes('flood') || cat.includes('water')) {
                                        icon = Waves
                                        color = '#30A2F3'
                                    } else if (cat.includes('silence')) {
                                        icon = VolumeX
                                        color = '#64748b'
                                    }

                                    return (
                                        <UrgentFlagItem
                                            key={alert.id}
                                            color={color}
                                            label={alert.category}
                                            location={alert.hub_name || 'Unknown Location'}
                                            time={new Date(alert.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            icon={icon}
                                        />
                                    )
                                })
                            ) : (
                                <div className="p-4 text-center text-sm text-muted-foreground">No urgent flags.</div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Charts row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 w-full">
                {/* Check-in Over Time */}
                <Card className="flex flex-col p-5 md:p-6 min-h-[300px]">
                    <CardHeader className="px-0 pt-0 pb-4">
                        <CardTitle className="text-lg font-bold text-slate-900">Check-in Over Time (Last 12h)</CardTitle>
                    </CardHeader>
                    <div className="w-full" style={{ height: 250, minHeight: 250 }}>
                        {isOverviewLoading ? (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                Loading chart data...
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height={250}>
                                <LineChart data={overviewData?.checkinData || []} margin={{ left: -20, right: 10, top: 10, bottom: 0 }}>
                                    <XAxis
                                        dataKey="time"
                                        tick={{ fill: 'var(--muted-foreground)', fontSize: 13 }}
                                        axisLine={false}
                                        tickLine={false}
                                        dy={10}
                                    />
                                    <YAxis
                                        tick={{ fill: 'var(--muted-foreground)', fontSize: 13 }}
                                        axisLine={false}
                                        tickLine={false}
                                        allowDecimals={false}
                                        width={30}
                                        dx={-10}
                                    />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="value"
                                        stroke="var(--primary)"
                                        strokeWidth={3}
                                        dot={false}
                                        activeDot={{ r: 6, fill: 'var(--primary)' }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </Card>

                {/* Hazards Breakdown */}
                <Card className="flex flex-col p-5 md:p-6 min-h-[300px]">
                    <CardHeader className="px-0 pt-0 pb-4">
                        <CardTitle className="text-lg font-bold text-slate-900">Hazards Breakdown</CardTitle>
                    </CardHeader>
                    <div className="w-full" style={{ height: 250, minHeight: 250 }}>
                        {isOverviewLoading ? (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                Loading chart data...
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart
                                    data={overviewData?.hazardData || []}
                                    layout="vertical"
                                    margin={{ left: 0, right: 20, top: 10, bottom: 0 }}
                                >
                                    <XAxis
                                        type="number"
                                        tick={{ fill: 'var(--muted-foreground)', fontSize: 13 }}
                                        axisLine={false}
                                        tickLine={false}
                                        dx={10}
                                    />
                                    <YAxis
                                        type="category"
                                        dataKey="name"
                                        tick={{ fill: 'var(--muted-foreground)', fontSize: 13, fontWeight: 500 }}
                                        axisLine={false}
                                        tickLine={false}
                                        width={110}
                                    />
                                    <Tooltip
                                        cursor={{ fill: '#f1f5f9' }}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={32}>
                                        {(overviewData?.hazardData || []).map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}-${entry.name}`}
                                                fill="var(--primary)"
                                                className="hover:opacity-80 transition-opacity"
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </Card>
            </div>
        </>
    )
}
