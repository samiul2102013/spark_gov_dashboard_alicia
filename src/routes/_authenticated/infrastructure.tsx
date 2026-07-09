import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMemo, useState, useEffect } from 'react'
import { z } from 'zod'
import { Battery, BatteryMedium, BatteryWarning, Sun, CloudOff, Wifi, WifiOff } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { PageHeader } from '@/components/sections/page-header'
import { DataTable, type DataTableColumn, DataTableFooter } from '@/components/ui/data-table'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useInfrastructureList } from '@/hooks/useInfrastructure'
import type { AdminHubList } from '@/types'

type BatteryStatus = 'green' | 'yellow' | 'red'
type SolarStatus = 'none' | 'charging'
type WifiStatus = 'offline' | 'online'

const searchSchema = z.object({
    page: z.number().optional(),
    limit: z.number().optional(),
    status: z.enum(['All', 'open', 'closed']).catch('All'),
    search: z.string().optional(),
})

export const Route = createFileRoute('/_authenticated/infrastructure')({
    validateSearch: searchSchema,
    component: InfrastructurePage,
})

function BatteryIndicator({ value, status }: { value: number; status: BatteryStatus }) {
    const Icon = status === 'green' ? Battery : status === 'yellow' ? BatteryMedium : BatteryWarning
    const colorClass = status === 'green' ? 'text-green-600' : status === 'yellow' ? 'text-yellow-500' : 'text-red-600'

    return (
        <div className={`flex items-center gap-2 font-medium ${colorClass}`}>
            <Icon className="size-5" />
            <span>{value}%</span>
        </div>
    )
}

function SolarIndicator({ status }: { status: SolarStatus }) {
    const isCharging = status === 'charging'
    const Icon = isCharging ? Sun : CloudOff
    const colorClass = isCharging ? 'text-green-600' : 'text-muted-foreground'

    return (
        <div className={`flex items-center gap-2 ${colorClass}`}>
            <Icon className="size-5" />
            <span className="hidden lg:inline">{isCharging ? 'Charging' : 'No Input'}</span>
        </div>
    )
}

function WifiIndicator({ status }: { status: WifiStatus }) {
    const isOnline = status === 'online'
    const Icon = isOnline ? Wifi : WifiOff
    const colorClass = isOnline ? 'text-green-600' : 'text-red-600'

    return (
        <div className={`flex items-center gap-2 ${colorClass}`}>
            <Icon className="size-5" />
            <span className="hidden lg:inline">Satellite Internet</span>
        </div>
    )
}

function InfrastructurePage() {
    const { status, page = 1, limit = 10, search } = Route.useSearch()
    const navigate = useNavigate({ from: Route.fullPath })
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

    const { data: infrastructureData, isLoading } = useInfrastructureList(page, limit, search)
    const hubs = infrastructureData?.results || []

    const filteredHubs = useMemo(() => {
        if (status === 'All') return hubs
        return hubs.filter((h) => h.status === status)
    }, [hubs, status])

    const querySearch = (search || '').toLowerCase().trim()
    const currentHubs = useMemo(() => {
        if (!querySearch) return filteredHubs
        return filteredHubs.filter(
            (h) =>
                h.name.toLowerCase().includes(querySearch) ||
                h.status.toLowerCase().includes(querySearch)
        )
    }, [filteredHubs, querySearch])

    const columns: DataTableColumn<AdminHubList>[] = useMemo(
        () => [
            {
                key: 'name',
                header: 'HUB NAME',
                className: 'font-medium py-2 px-2 text-sm',
                render: (hub) => hub.name,
            },
            {
                key: 'location',
                header: 'LOCATION',
                className: 'py-2 text-muted-foreground text-left',
                headerClassName: 'text-left',
                render: (hub) => `Lat: ${hub.location.latitude.toFixed(4)}, Lng: ${hub.location.longitude.toFixed(4)}`,
            },
            {
                key: 'status',
                header: 'STATUS',
                className: 'py-2 text-left',
                headerClassName: 'text-left',
                render: (hub) => (
                    <Badge variant={hub.status === 'open' ? 'success' : 'destructive'} className="uppercase">
                        {hub.status}
                    </Badge>
                ),
            },
            {
                key: 'battery',
                header: 'BATTERY',
                className: 'py-2 text-left',
                headerClassName: 'text-left',
                render: (hub) => {
                    const color: BatteryStatus = hub.battery_percentage > 50 ? 'green' : hub.battery_percentage > 20 ? 'yellow' : 'red'
                    return <BatteryIndicator value={hub.battery_percentage} status={color} />
                },
            },
            {
                key: 'solar',
                header: 'SOLAR',
                className: 'py-2 hidden md:table-cell text-left',
                headerClassName: 'text-left',
                render: (hub) => <SolarIndicator status={hub.solar?.input_w && hub.solar.input_w > 0 ? 'charging' : 'none'} />,
            },
            {
                key: 'wifi',
                header: 'CONNECTIVITY',
                className: 'py-2 hidden sm:table-cell text-left',
                headerClassName: 'text-left',
                render: (hub) => <WifiIndicator status={hub.connectivity?.starlink ? 'online' : 'offline'} />,
            },
            {
                key: 'last_sync',
                header: 'LAST SYNC',
                className: 'py-2 hidden lg:table-cell text-left',
                headerClassName: 'text-left',
                render: (hub) => {
                    const date = hub.sync?.last_sync_at ? new Date(hub.sync.last_sync_at) : null
                    return (
                        <span className="text-muted-foreground">
                            {date ? date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'Unknown'}
                        </span>
                    )
                },
            },
        ],
        [],
    )

    return (
        <>
            <PageHeader 
                title="Infrastructure" 
                description="Hub status and connectivity overview" 
                lastUpdated="05:41:15 PM" 
                searchValue={localSearch}
                onSearchChange={setLocalSearch}
            />

            <div className="flex justify-end mb-2">
                <ToggleGroup
                    type="single"
                    value={status}
                    onValueChange={(value) => {
                        if (value) {
                            navigate({ search: (prev) => ({ ...prev, status: value as any }) })
                        }
                    }}
                    className="inline-flex w-full sm:w-fit h-10 bg-muted p-1.5 rounded-full overflow-x-auto justify-start border-0 gap-0"
                >
                    <ToggleGroupItem
                        value="All"
                        className="rounded-full px-4 h-full text-xs font-medium data-[state=on]:bg-white data-[state=on]:text-primary data-[state=on]:shadow-sm text-muted-foreground transition-all"
                    >
                        All
                    </ToggleGroupItem>
                    <ToggleGroupItem
                        value="open"
                        className="rounded-full px-4 h-full text-xs font-medium data-[state=on]:bg-white data-[state=on]:text-primary data-[state=on]:shadow-sm text-muted-foreground transition-all"
                    >
                        Open
                    </ToggleGroupItem>
                    <ToggleGroupItem
                        value="closed"
                        className="rounded-full px-4 h-full text-xs font-medium data-[state=on]:bg-white data-[state=on]:text-primary data-[state=on]:shadow-sm text-muted-foreground transition-all"
                    >
                        Closed
                    </ToggleGroupItem>
                </ToggleGroup>
            </div>

            {/* Table */}
            <Card className="flex-1 overflow-hidden shadow-sm flex flex-col min-h-0">
                <CardContent className="p-4 flex-1 flex flex-col">
                    {isLoading ? (
                        <div className="flex-1 flex items-center justify-center text-muted-foreground">Loading infrastructure data...</div>
                    ) : (
                        <div className="flex-1 flex flex-col gap-4">
                            <DataTable
                                columns={columns}
                                data={currentHubs}
                                noun="hubs"
                                emptyIcon={<BatteryWarning className="h-6 w-6" />}
                            />
                            <div className="mt-auto pt-4 border-t">
                                <DataTableFooter
                                    page={page}
                                    limit={limit}
                                    total={infrastructureData?.count || 0}
                                    onPageChange={(newPage) => navigate({ search: (prev) => ({ ...prev, page: newPage }) })}
                                    onLimitChange={(newLimit) => navigate({ search: (prev) => ({ ...prev, limit: newLimit, page: 1 }) })}
                                    limitOptions={[10, 20, 50]}
                                    noun="hubs"
                                />
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </>
    )
}
