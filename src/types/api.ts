export interface BackendResponse<T> {
    status: string
    data: T
}

export interface PaginatedResponse<T> {
    count: number
    next: string | null
    previous: string | null
    results: T[]
}

export type Paginated<T> = {
    items: T[]
    total: number
}
