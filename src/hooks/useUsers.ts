import { useQuery, useMutation, useQueryClient, queryOptions } from '@tanstack/react-query'
import { getProfile, updateProfile, changePassword } from '@/data/users'
import { authKeys } from './keys'
import type { UserProfile, ChangePasswordData, ChangePasswordResponse } from '@/types'

export const profileQueryOptions = () =>
    queryOptions<UserProfile, Error>({
        queryKey: authKeys.profile(),
        queryFn: getProfile,
        enabled: !!localStorage.getItem('access_token'),
    })

export function useProfile() {
    return useQuery<UserProfile, Error>(profileQueryOptions())
}

export function useUpdateProfile() {
    const queryClient = useQueryClient()
    return useMutation<UserProfile, Error, Partial<UserProfile> | FormData>({
        mutationFn: updateProfile,
        onSuccess: (data) => {
            queryClient.setQueryData(authKeys.profile(), data)
            queryClient.invalidateQueries({ queryKey: authKeys.profile() })
        },
    })
}

export function useChangePassword() {
    return useMutation<ChangePasswordResponse, Error, ChangePasswordData>({
        mutationFn: changePassword,
    })
}
