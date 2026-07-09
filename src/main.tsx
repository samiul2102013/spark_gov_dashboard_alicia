import ReactDOM from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { routeTree } from './routeTree.gen'
import { PendingComp } from '@/components/sections/pending-comp'
import { ErrorComp } from '@/components/sections/error-comp'
import { NotFoundComp } from '@/components/sections/not-found-comp'

import { queryClient } from '@/lib/query-client'

const router = createRouter({
    routeTree,
    context: { queryClient },
    defaultPreload: 'intent',
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    defaultPendingComponent: PendingComp,
    defaultErrorComponent: ErrorComp,
    defaultNotFoundComponent: NotFoundComp,
})

declare module '@tanstack/react-router' {
    interface Register {
        router: typeof router
    }
}

declare module '@tanstack/react-query' {
    interface Register {
        defaultError: Error
    }
}

const rootElement = document.getElementById('app')!

if (!rootElement.innerHTML) {
    const root = ReactDOM.createRoot(rootElement)
    root.render(
        <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />
        </QueryClientProvider>,
    )
}
