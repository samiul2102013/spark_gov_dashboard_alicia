import { createFileRoute } from '@tanstack/react-router'
import { useState, useRef } from 'react'
import { useProfile, useUpdateProfile, useChangePassword } from '@/hooks/useUsers'
import { resolveImage } from '@/lib/utils'
import { toast } from 'sonner'
import {
    Lock,
    EyeOff,
    Eye,
    User,
    Briefcase,
    MapPin,
    Mail,
    ShieldCheck,
    Smartphone,
    MailCheck,
    Edit,
    Users,
    HeartPulse,
    Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/sections/page-header'
import { Field, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupText, InputGroupInput, InputGroupButton } from '@/components/ui/input-group'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import imgProfile3D from '@/assets/profile_dummy.png'

export const Route = createFileRoute('/_authenticated/settings')({
    component: SettingsPage,
})
interface PasswordFieldProps {
    label: string
    value: string
    onChange: (val: string) => void
    placeholder?: string
}

function PasswordField({ label, value, onChange, placeholder = '••••••••' }: PasswordFieldProps) {
    const [showPassword, setShowPassword] = useState(false)
    return (
        <Field>
            <FieldLabel>{label}</FieldLabel>
            <InputGroup className="rounded-full bg-muted/50 border-transparent focus-within:ring-primary/20">
                <InputGroupAddon align="inline-start">
                    <InputGroupText>
                        <Lock className="size-5" />
                    </InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                    type={showPassword ? 'text' : 'password'}
                    placeholder={placeholder}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                />
                <InputGroupAddon align="inline-end">
                    <InputGroupButton
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="text-muted-foreground hover:text-foreground hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                    >
                        {showPassword ? <Eye className="size-5" /> : <EyeOff className="size-5" />}
                    </InputGroupButton>
                </InputGroupAddon>
            </InputGroup>
        </Field>
    )
}

function SecurityTab() {
    const [oldPassword, setOldPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const changePasswordMutation = useChangePassword()

    const handleUpdate = () => {
        if (!oldPassword) {
            toast.error('Please enter your current password')
            return
        }
        if (!newPassword) {
            toast.error('Please enter a new password')
            return
        }
        if (newPassword.length < 8) {
            toast.error('New password must be at least 8 characters')
            return
        }
        if (newPassword !== confirmPassword) {
            toast.error('New password and confirmation password do not match')
            return
        }

        changePasswordMutation.mutate(
            {
                old_password: oldPassword,
                new_password: newPassword,
                confirm_password: confirmPassword,
            },
            {
                onSuccess: () => {
                    toast.success('Password updated successfully')
                    setOldPassword('')
                    setNewPassword('')
                    setConfirmPassword('')
                },
                onError: (error: any) => {
                    toast.error(error.message || 'Failed to update password')
                },
            },
        )
    }

    return (
        <div className="flex flex-col items-center gap-4 w-full pb-4 flex-1">
            <div className="flex flex-col gap-4 w-full max-w-2xl mt-8">
                <PasswordField label="Current Password" value={oldPassword} onChange={setOldPassword} />
                <PasswordField label="New Password" value={newPassword} onChange={setNewPassword} />
                <PasswordField label="Confirm Password" value={confirmPassword} onChange={setConfirmPassword} />
                <div className="mt-8">
                    <Button size="lg" className="w-full" onClick={handleUpdate} disabled={changePasswordMutation.isPending}>
                        {changePasswordMutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                        Update Password
                    </Button>
                </div>
            </div>
        </div>
    )
}

function TwoFactorTab() {
    const [method, setMethod] = useState<'app' | 'email'>('app')

    return (
        <div className="flex flex-col items-center gap-4 w-full pb-4 flex-1">
            <div className="flex flex-col gap-6 w-full max-w-2xl mt-8">
                <div className="flex flex-col gap-2">
                    <h3 className="font-semibold text-lg md:text-xl">Two-Factor Authentication</h3>
                    <p className="text-muted-foreground text-base">Protect your account with an extra layer of security.</p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-[12px] bg-muted/30 border">
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-3">
                            <ShieldCheck className="size-8 text-emerald-600" />
                            <p className="font-semibold text-md">Status</p>
                        </div>
                        <Badge variant="success" className="w-fit">
                            Enabled
                        </Badge>
                    </div>
                    <Switch defaultChecked className="data-[state=checked]:bg-primary scale-125 origin-right" />
                </div>

                <div className="flex flex-col gap-4 mt-2">
                    <p className="font-medium text-lg text-foreground">Authentication Method</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div
                            onClick={() => setMethod('app')}
                            className={`flex items-center gap-4 p-4 rounded-[12px] border-2 cursor-pointer transition-colors ${method === 'app' ? 'border-primary bg-primary/5' : 'border-transparent bg-muted/50 hover:bg-muted'}`}
                        >
                            <div
                                className={`size-12 rounded-full bg-white flex items-center justify-center shrink-0 border ${method === 'app' ? 'border-primary/20 text-primary' : 'text-muted-foreground'}`}
                            >
                                <Smartphone className="size-6" />
                            </div>
                            <div className="flex flex-col gap-1">
                                <p className={`font-medium text-lg ${method === 'app' ? 'text-primary' : 'text-foreground'}`}>
                                    Authenticator App
                                </p>
                                <p className="text-muted-foreground text-sm">Google Auth, Authy etc</p>
                            </div>
                        </div>

                        <div
                            onClick={() => setMethod('email')}
                            className={`flex items-center gap-4 p-4 rounded-[12px] border-2 cursor-pointer transition-colors ${method === 'email' ? 'border-primary bg-primary/5' : 'border-transparent bg-muted/50 hover:bg-muted'}`}
                        >
                            <div
                                className={`size-12 rounded-full bg-white flex items-center justify-center shrink-0 border ${method === 'email' ? 'border-primary/20 text-primary' : 'text-muted-foreground'}`}
                            >
                                <MailCheck className="size-6" />
                            </div>
                            <div className="flex flex-col gap-1">
                                <p className={`font-medium text-lg ${method === 'email' ? 'text-primary' : 'text-foreground'}`}>
                                    Email OTP
                                </p>
                                <p className="text-muted-foreground text-sm">Codes sent to inbox</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-8 flex justify-end">
                    <Button size="lg" className="w-full" onClick={() => toast.success('2FA settings saved')}>
                        Save Changes
                    </Button>
                </div>
            </div>
        </div>
    )
}

interface FormInputProps {
    label: string
    icon: React.ElementType
    defaultValue?: string
    name?: string
    disabled?: boolean
    type?: string
}

function FormInput({ label, icon: Icon, defaultValue, name, disabled, type = 'text' }: FormInputProps) {
    return (
        <Field>
            <FieldLabel>{label}</FieldLabel>
            <InputGroup
                className={`rounded-full bg-muted/50 border-transparent focus-within:ring-primary/20 ${disabled ? 'opacity-70 pointer-events-none' : ''}`}
            >
                <InputGroupAddon align="inline-start">
                    <InputGroupText>
                        <Icon className="size-5" />
                    </InputGroupText>
                </InputGroupAddon>
                <InputGroupInput type={type} name={name} defaultValue={defaultValue} disabled={disabled} className="font-medium" />
            </InputGroup>
        </Field>
    )
}

function ProfileTab() {
    const { data: user } = useProfile()
    const updateMutation = useUpdateProfile()
    const [isEditing, setIsEditing] = useState(false)
    const [selectedImage, setSelectedImage] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0]
            setSelectedImage(file)
            setPreviewUrl(URL.createObjectURL(file))
            setIsEditing(true)
        }
    }

    const handleCancel = () => {
        setIsEditing(false)
        setSelectedImage(null)
        setPreviewUrl(null)
        if (fileInputRef.current) fileInputRef.current.value = ''
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        
        // We will build a new FormData payload to strictly match the multipart/form-data API spec
        const submitData = new FormData()
        
        const fullName = formData.get('full_name') as string
        if (fullName) submitData.append('full_name', fullName)
            
        const householdSize = formData.get('household_size')
        if (householdSize) submitData.append('household_size', String(householdSize))
            
        const medicalNeeds = formData.get('medical_needs') as string
        if (medicalNeeds !== null) submitData.append('medical_needs', medicalNeeds)

        if (selectedImage) {
            submitData.append('profile_photo', selectedImage)
        }

        updateMutation.mutate(submitData, {
            onSuccess: () => {
                toast.success('Profile changes saved')
                setIsEditing(false)
                setSelectedImage(null)
            },
            onError: (err) => toast.error(err.message || 'Failed to update profile'),
        })
    }

    return (
        <div className="w-full flex flex-col items-center flex-1">
            <div className="flex flex-col items-center gap-8 md:gap-10 w-full mt-4">
                {/* Avatar */}
                <div className="flex justify-center relative">
                    <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                        <Avatar className="size-32 md:size-36 ring-4 ring-white shadow-sm">
                            <AvatarImage
                                src={previewUrl || (user?.profile_photo ? resolveImage(user.profile_photo) : imgProfile3D)}
                                alt="Profile Picture"
                                className="group-hover:scale-105 transition-transform duration-500 object-cover"
                            />
                            <AvatarFallback>{user?.full_name ? user.full_name.substring(0, 2).toUpperCase() : 'U'}</AvatarFallback>
                        </Avatar>
                        {/* Edit button */}
                        <div className="absolute bottom-0 right-0 bg-primary/80 text-primary-foreground size-10 rounded-full flex items-center justify-center shadow-sm ring-4 ring-white group-hover:scale-110 transition-transform">
                            <Edit className="size-4" />
                        </div>
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageChange} />
                    </div>
                </div>

                {/* Form rows */}
                <form key={user?.email || 'loading'} onSubmit={handleSubmit} className="flex flex-col gap-6 w-full max-w-4xl">
                    {/* Row 1: Full Name + Phone */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
                        <FormInput
                            label="Full Name"
                            name="full_name"
                            defaultValue={user?.full_name || ''}
                            icon={User}
                            disabled={!isEditing}
                        />
                        <FormInput label="Phone Number" defaultValue={user?.phone_number || ''} icon={Smartphone} disabled />
                    </div>

                    {/* Row 2: Role + Hub */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
                        <FormInput label="Role" defaultValue={user?.role || 'user'} icon={Briefcase} disabled />
                        <FormInput
                            label="Primary Hub ID"
                            defaultValue={user?.hub_id ? String(user.hub_id) : 'None'}
                            icon={MapPin}
                            disabled
                        />
                    </div>

                    {/* Row 3: Household Size + Medical Needs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
                        <FormInput
                            label="Household Size"
                            name="household_size"
                            type="number"
                            defaultValue={user?.household_size ? String(user.household_size) : ''}
                            icon={Users}
                            disabled={!isEditing}
                        />
                        <FormInput
                            label="Medical Needs"
                            name="medical_needs"
                            defaultValue={user?.medical_needs || ''}
                            icon={HeartPulse}
                            disabled={!isEditing}
                        />
                    </div>

                    {/* Email */}
                    <div className="w-full">
                        <FormInput label="Email" defaultValue={user?.email || ''} icon={Mail} disabled />
                    </div>

                    {/* Buttons */}
                    <div className="mt-4 w-full flex flex-col sm:flex-row gap-4">
                        {!isEditing ? (
                            <Button size="lg" className="w-full" type="button" onClick={() => setIsEditing(true)}>
                                Edit Profile
                            </Button>
                        ) : (
                            <>
                                <Button
                                    size="lg"
                                    variant="outline"
                                    className="w-full sm:flex-1"
                                    type="button"
                                    onClick={handleCancel}
                                    disabled={updateMutation.isPending}
                                >
                                    Cancel
                                </Button>
                                <Button size="lg" className="w-full sm:flex-1" type="submit" disabled={updateMutation.isPending}>
                                    {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </>
                        )}
                    </div>
                </form>
            </div>
        </div>
    )
}

type NotifRow = {
    key: string
    title: string
    description: string
    defaultOn: boolean
}

const notifRows = [
    {
        key: 'silence',
        title: 'Silence Alerts',
        description: 'Temporarily mute all non-critical push and email notifications.',
        defaultOn: false,
    },
    {
        key: 'medical',
        title: 'Urgent Medical Flags',
        description: 'Receive immediate alerts when AI detects potential medical emergencies.',
        defaultOn: true,
    },
    {
        key: 'battery',
        title: 'Hub Battery Critical',
        description: 'Get notified when any infrastructure hub drops below 20% battery capacity.',
        defaultOn: true,
    },
    {
        key: 'report',
        title: 'New AI Situation Report Available',
        description: 'Be alerted the moment a new scheduled or ad-hoc AI report is generated.',
        defaultOn: true,
    },
] satisfies Array<NotifRow>

function NotificationsTab() {
    const [toggles, setToggles] = useState<{ [key: string]: boolean }>(Object.fromEntries(notifRows.map((r) => [r.key, r.defaultOn])))

    return (
        <div className="w-full flex justify-center flex-1">
            <div className="flex flex-col gap-8 w-full max-w-4xl mt-8">
                {notifRows.map((row) => (
                    <div key={row.key} className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-4">
                        <div className="flex flex-col gap-1.5 flex-1 pr-8">
                            <p className="font-semibold text-lg text-foreground">{row.title}</p>
                            <p className="text-muted-foreground text-sm leading-relaxed">{row.description}</p>
                        </div>
                        <Switch
                            checked={toggles[row.key]}
                            onClick={() => toast.success('Notification settings Updated.')}
                            onCheckedChange={(v) => setToggles((prev) => ({ ...prev, [row.key]: v }))}
                            className="data-[state=checked]:bg-primary scale-125"
                        />
                    </div>
                ))}
            </div>
        </div>
    )
}

function SettingsPage() {
    return (
        <>
            <PageHeader title="Settings" description="Manage your account & apps." lastUpdated="05:41:15 PM" />

            <Tabs defaultValue="profile" className="flex-1 flex flex-col w-full min-h-0">
                <TabsList className="inline-flex w-fit h-10 md:h-12 bg-muted p-1.5 rounded-full overflow-x-auto justify-start border-0">
                    <TabsTrigger
                        value="profile"
                        className="rounded-full px-6 h-full text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm text-muted-foreground transition-all"
                    >
                        My Profile
                    </TabsTrigger>
                    <TabsTrigger
                        value="security"
                        className="rounded-full px-6 h-full text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm text-muted-foreground transition-all"
                    >
                        Security
                    </TabsTrigger>
                    <TabsTrigger
                        value="2fa"
                        className="rounded-full px-6 h-full text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm text-muted-foreground transition-all"
                    >
                        Two-Factor Auth
                    </TabsTrigger>
                    <TabsTrigger
                        value="notifications"
                        className="rounded-full px-6 h-full text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm text-muted-foreground transition-all"
                    >
                        Notifications
                    </TabsTrigger>
                </TabsList>

                <div className="mt-2 flex-1 bg-white rounded-[12px] p-6 md:p-10 flex flex-col shadow-sm min-h-0 overflow-y-auto">
                    <TabsContent value="profile" className="m-0 border-0 p-0 outline-none flex-1 data-[state=active]:flex flex-col">
                        <ProfileTab />
                    </TabsContent>
                    <TabsContent value="security" className="m-0 border-0 p-0 outline-none flex-1 data-[state=active]:flex flex-col">
                        <SecurityTab />
                    </TabsContent>
                    <TabsContent value="2fa" className="m-0 border-0 p-0 outline-none flex-1 data-[state=active]:flex flex-col">
                        <TwoFactorTab />
                    </TabsContent>
                    <TabsContent value="notifications" className="m-0 border-0 p-0 outline-none flex-1 data-[state=active]:flex flex-col">
                        <NotificationsTab />
                    </TabsContent>
                </div>
            </Tabs>
        </>
    )
}
