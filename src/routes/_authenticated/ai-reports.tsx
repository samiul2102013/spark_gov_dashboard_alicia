import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useMemo, useEffect } from 'react'
import { z } from 'zod'
import { Clock, Sparkles, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { PageHeader } from '@/components/sections/page-header'
import { DataTableFooter } from '@/components/ui/data-table'
import { useReports } from '@/hooks/useReports'
import type { SituationReport } from '@/types'
import { cn } from '@/lib/utils'

const searchSchema = z.object({
    page: z.number().optional(),
    limit: z.number().optional(),
    search: z.string().optional(),
})

export const Route = createFileRoute('/_authenticated/ai-reports')({
    validateSearch: searchSchema,
    component: AiReportsPage,
})

interface TimelineCardProps {
    report: SituationReport
    active: boolean
    onClick: () => void
}

function TimelineCard({ report, active, onClick }: TimelineCardProps) {
    return (
        <Card
            onClick={onClick}
            className={cn(
                'cursor-pointer transition-all py-3 hover:bg-muted/50',
                active ? 'ring-2 ring-primary bg-primary/5 shadow-md hover:bg-primary/10' : 'shadow-sm',
            )}
        >
            <CardContent className="px-3 py-0 flex flex-col gap-2">
                <div className="flex gap-2 items-center text-muted-foreground">
                    <Clock className="size-4" />
                    <p className="font-medium text-xs">{new Date(report.created_at).toLocaleString()}</p>
                </div>
                <div className="flex flex-col gap-1">
                    <h3 className="font-semibold text-sm leading-tight">{report.hub_name || 'General Report'}</h3>
                    <p className="text-muted-foreground text-xs leading-tight line-clamp-2">{report.summary}</p>
                </div>
            </CardContent>
        </Card>
    )
}

function formatAiSummary(text: string | undefined | null) {
    if (!text) return null;

    // Step 1: Normalize literal escaped \n sequences (e.g. from JSON API) into real newlines
    let normalized = text.replace(/\\n/g, '\n').replace(/\\r/g, '\r');

    // Step 2: If still no real newlines, apply smart sentence-break heuristics
    if (!normalized.includes('\n')) {
        normalized = normalized
            .replace(/(Activity:\s*\d+)\s+/gi, '$1\n')              // Break after "Activity: <number>"
            .replace(/\.\s+(?=Hubs:)/gi, '.\n\n')                   // Double break before "Hubs:"
            .replace(/\.\s+(?=Alerts:)/gi, '.\n\n')                 // Double break before "Alerts:"
            .replace(/\.\s+(?=[A-Z][a-z])/g, '.\n');               // Break after other sentences
    }

    const lines = normalized.split(/\r?\n/);

    return lines.map((line, i) => {
        if (line.trim() === '') {
            // Render blank lines as a visual gap
            return <span key={i} className="block mt-2" />;
        }
        return (
            <span key={i} className="block">
                {line}
            </span>
        );
    });
}


function AiReportsPage() {
    const { page = 1, limit = 5, search } = Route.useSearch()
    const navigate = useNavigate({ from: Route.fullPath })
    const [selectedId, setSelectedId] = useState<number | null>(null)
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

    const { data: reportsData, isLoading } = useReports(page, limit)

    const reports = reportsData?.results || []

    const querySearch = (search || '').toLowerCase().trim()
    const currentReports = useMemo(() => {
        if (!querySearch) return reports
        return reports.filter(
            (r) =>
                (r.hub_name || '').toLowerCase().includes(querySearch) ||
                (r.summary || '').toLowerCase().includes(querySearch)
        )
    }, [reports, querySearch])

    const selected = selectedId 
        ? currentReports.find((r) => r.id === selectedId) || currentReports[0]
        : currentReports[0]

    return (
        <>
            <PageHeader
                title="AI Situation Reports"
                description="Automated intelligence & operational summaries"
                lastUpdated="05:30:00 PM"
                searchValue={localSearch}
                onSearchChange={setLocalSearch}
            />

            {/* Two-column layout */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 flex-1 min-h-0 overflow-hidden">
                {/* Left: Timeline */}
                <div className="flex flex-col gap-4 xl:col-span-4 h-full min-h-0 overflow-hidden">
                    <h2 className="text-lg font-semibold text-muted-foreground shrink-0">Timeline</h2>
                    <Card className="flex flex-col flex-1 min-h-0 overflow-hidden shadow-sm">
                        <ScrollArea className="flex-1">
                            <div className="p-4 flex flex-col gap-3">
                                {isLoading ? (
                                    <div className="text-muted-foreground p-8 text-center bg-white rounded-xl shadow-sm">
                                        Loading timeline...
                                    </div>
                                ) : currentReports.length === 0 ? (
                                    <div className="text-muted-foreground p-8 text-center bg-white rounded-xl shadow-sm text-sm">
                                        No reports match your search query.
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex flex-col gap-3">
                                            {currentReports.map((report) => (
                                                <TimelineCard
                                                    key={report.id}
                                                    report={report}
                                                    active={selected && report.id === selected.id}
                                                    onClick={() => setSelectedId(report.id)}
                                                />
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                        </ScrollArea>
                        {!isLoading && (
                            <div className="border-t bg-white p-3 shrink-0 [&>div]:flex-wrap">
                                <DataTableFooter
                                    page={page}
                                    limit={limit}
                                    total={reportsData?.count || 0}
                                    onPageChange={(newPage) => navigate({ search: (prev) => ({ ...prev, page: newPage }) })}
                                    onLimitChange={(newLimit) => navigate({ search: (prev) => ({ ...prev, limit: newLimit, page: 1 }) })}
                                    limitOptions={[2, 3, 4, 5]}
                                    noun="reports"
                                />
                            </div>
                        )}</Card>
                </div>

                {/* Right: Intelligence Document View */}
                <div className="flex flex-col gap-4 xl:col-span-8 flex-1 min-w-0 min-h-0 overflow-hidden">
                    <h2 className="text-lg font-semibold text-muted-foreground shrink-0">Intelligence Document View</h2>

                    <Card className="flex-1 overflow-hidden flex flex-col shadow-sm pt-3 pb-0">
                        <ScrollArea className="flex-1">
                            {isLoading ? (
                                <div className="p-8 text-center text-muted-foreground">Loading report...</div>
                            ) : currentReports.length === 0 ? (
                                <div className="p-8 text-center text-muted-foreground">No reports match your search query.</div>
                            ) : (
                                <CardContent className="flex flex-col gap-5">
                                    {/* Header */}
                                    <div className="flex flex-col gap-2">
                                        <div className="flex gap-2 items-center text-muted-foreground">
                                            <Clock className="size-4" />
                                            <p className="font-medium text-sm">{new Date(selected.created_at).toLocaleString()}</p>
                                        </div>
                                        <h3 className="font-semibold text-lg leading-tight">{selected.hub_name || 'General Report'}</h3>
                                        <p className="text-sm text-muted-foreground">
                                            Generated by: {selected.generated_by} {selected.is_auto ? '(Auto)' : ''}
                                        </p>
                                    </div>

                                    {/* Summary */}
                                    <div className="bg-primary/5 rounded-xl p-4 border border-primary/10 flex flex-col gap-4 mt-2">
                                        <div className="flex gap-2 items-center text-primary">
                                            <Sparkles className="size-5" />
                                            <h4 className="font-semibold text-lg">AI Summary</h4>
                                        </div>
                                        <div className="text-muted-foreground text-sm leading-relaxed italic">
                                            {formatAiSummary(selected.summary)}
                                        </div>
                                    </div>

                                    {/* Buttons */}
                                    <div className="flex flex-col sm:flex-row items-center justify-start gap-4 mt-4">
                                        {selected.pdf_file && (
                                            <Button className="w-full sm:w-auto gap-2" asChild>
                                                <a href={selected.pdf_file} target="_blank" rel="noreferrer">
                                                    <Download className="size-4" />
                                                    Download PDF
                                                </a>
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            )}
                        </ScrollArea>
                    </Card>
                </div>
            </div>
        </>
    )
}
