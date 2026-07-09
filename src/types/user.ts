export interface LoginResponse {
    status: string
    data: {
        access: string
        refresh: string
    }
    message?: string
}

export interface UserProfile {
    role: string
    full_name: string
    phone_number: string
    email: string
    hub_id: number | null
    secondary_hub_id: number | null
    username?: string
    household_size?: number
    medical_needs?: string
    latitude?: string
    longitude?: string
    profile_photo?: string
}

export interface ProfileResponse {
    status: string
    data: UserProfile
    message?: string
}

export interface ChangePasswordData {
    old_password: string
    new_password: string
    confirm_password: string
}

export interface ChangePasswordResponse {
    status: string
    data: {
        message: string
    }
    message?: string
}
