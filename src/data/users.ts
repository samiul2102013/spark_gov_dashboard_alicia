import { client } from './client'
import type { UserProfile, ProfileResponse, ChangePasswordData, ChangePasswordResponse } from '@/types'

export async function getProfile(): Promise<UserProfile> {
    const response = await client<ProfileResponse>('/users/profile/')
    return response.data
}

export async function updateProfile(data: Partial<UserProfile> | FormData): Promise<UserProfile> {
    const response = await client<ProfileResponse>('/users/profile/', {
        method: 'PUT',
        data,
    })
    return response.data
}

export async function changePassword(data: ChangePasswordData): Promise<ChangePasswordResponse> {
    return client<ChangePasswordResponse>('/users/change-password/', {
        method: 'PUT',
        data,
    })
}
