import { client } from './client'
import type { LoginResponse } from '@/types'

export async function login(credentials: any): Promise<LoginResponse> {
    return client<LoginResponse>('/auth/login/', { data: credentials })
}

export async function logout(refreshToken: string): Promise<any> {
    return client('/auth/logout/', { data: { refresh: refreshToken } })
}

export async function forgotPassword(identifier: string): Promise<any> {
    return client('/auth/forgot-password/', { data: { identifier } })
}

export async function resendOtp(identifier: string): Promise<any> {
    return client('/auth/forgot-password/', { data: { identifier } })
}

export async function verifyPassword(identifier: string, code: string): Promise<any> {
    return client('/auth/verify-reset-otp/', { data: { identifier, code } })
}

export async function resetPassword(data: { new_password: string; confirm_password: string }, token?: string): Promise<any> {
    const config: any = { data }
    if (token) {
        config.headers = { Authorization: `Bearer ${token}` }
    }
    return client('/auth/reset-password/', config)
}

export async function validateInviteToken(token: string): Promise<any> {
    return client(`/auth/invite/${token}/`, {
        method: 'POST',
    })
}

export async function acceptInvite(data: { token: string; password: string; confirm_password: string }): Promise<any> {
    return client('/auth/invite/accept/', {
        method: 'POST',
        data,
    })
}
