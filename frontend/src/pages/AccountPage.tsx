import { useState } from 'react'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/layout/PageHeader'
import { useAuthStore } from '@/store/authStore'
import { useUiStore } from '@/store/uiStore'
import { USER_ROLE_LABELS } from '@/utils/constants'

export function AccountPage() {
  const user = useAuthStore((s) => s.user)
  const pushToast = useUiStore((s) => s.pushToast)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')

  if (!user) return null

  return (
    <div>
      <PageHeader title="Account" description="Your profile and sign-in details." />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <div className="flex items-center gap-4">
            <Avatar name={user.name} size="lg" />
            <div>
              <p className="text-h4 text-text-primary">{user.name}</p>
              <p className="text-sm text-text-secondary">{user.email}</p>
              <Badge variant="info" className="mt-2">
                {USER_ROLE_LABELS[user.role]}
              </Badge>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Change password</CardTitle>
          </CardHeader>
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              setCurrentPassword('')
              setNewPassword('')
              pushToast({ variant: 'success', title: 'Password updated' })
            }}
          >
            <FormField label="Current password" required>
              {(f) => <Input {...f} type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />}
            </FormField>
            <FormField label="New password" required hint="At least 8 characters">
              {(f) => <Input {...f} type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={8} />}
            </FormField>
            <Button type="submit" className="w-fit" disabled={!currentPassword || newPassword.length < 8}>
              Update password
            </Button>
            <p className="text-xs text-text-tertiary">Password changes are simulated in this preview — the backend will handle real authentication.</p>
          </form>
        </Card>
      </div>
    </div>
  )
}
