import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { login, logout } from '@/data/auth'
import type { LoginResponse } from '@/types'
import { profileQueryOptions } from './useUsers'

export function useAuth() {
    const queryClient = useQueryClient()
    const navigate = useNavigate()

    const loginMutation = useMutation<LoginResponse, Error, any>({
        mutationFn: login,
        onSuccess: async (response) => {
            if (response.data?.access) {
                localStorage.setItem('access_token', response.data.access)
            }
            if (response.data?.refresh) {
                localStorage.setItem('refresh_token', response.data.refresh)
            }

            try {
                // Fetch profile to verify role before allowing login
                const profile = await queryClient.fetchQuery(profileQueryOptions())
                
                if (profile.role !== 'government') {
                    throw new Error('Access denied: You must be a government user to access this dashboard.')
                }
            } catch (error) {
                // If profile fetch fails or role is invalid, clean up and propagate error
                localStorage.removeItem('access_token')
                localStorage.removeItem('refresh_token')
                throw error
            }

            navigate({ to: '/' })
        },
    })

    const logoutMutation = useMutation({
        mutationFn: async () => {
            const refreshToken = localStorage.getItem('refresh_token')
            if (refreshToken) {
                await logout(refreshToken)
            }
        },
        onSettled: () => {
            localStorage.removeItem('access_token')
            localStorage.removeItem('refresh_token')
            queryClient.clear()
            navigate({ to: '/signin' })
        },
    })

    return {
        login: loginMutation,
        logout: logoutMutation,
    }
}
