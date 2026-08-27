import { AlertTriangle, Edit3, PlusCircle, ShieldCheck } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/layout/PageHeader'
import { useUsers } from '@/hooks/useUsers'
import { useOpenOverlay } from '@/hooks/useOverlayNavigation'
import { USER_ROLE_LABELS } from '@/utils/constants'
import type { User } from '@/types'

export function UsersPage() {
  const { data: users, isLoading, isError } = useUsers()
  const openOverlay = useOpenOverlay()

  const columns: DataTableColumn<User>[] = [
    {
      key: 'name',
      header: 'User',
      render: (u) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={u.name} size="sm" />
          <div>
            <p className="font-medium text-text-primary">{u.name}</p>
            <p className="text-xs text-text-tertiary">{u.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'role', header: 'Role', render: (u) => USER_ROLE_LABELS[u.role] },
    { key: 'status', header: 'Status', render: (u) => <Badge variant={u.isActive ? 'success' : 'neutral'}>{u.isActive ? 'Active' : 'Inactive'}</Badge> },
  ]

  return (
    <div>
      <PageHeader
        title="Users"
        description="Everyone with access to your store's account."
        actions={
          <Button leftIcon={<PlusCircle className="size-4" />} onClick={() => openOverlay('/users/new')}>
            Invite user
          </Button>
        }
      />

      <Card padding="none">
        {isError ? (
          <EmptyState icon={<AlertTriangle className="size-5" />} title="Couldn't load users" description="Something went wrong. Please try again." />
        ) : (
          <DataTable
            columns={columns}
            rows={users ?? []}
            getRowId={(u) => u.id}
            loading={isLoading}
            onRowClick={(u) => openOverlay(`/users/${u.id}`)}
            rowActions={(u) => (
              <DropdownMenu label={`Actions for ${u.name}`} items={[{ label: 'Edit', icon: <Edit3 className="size-4" />, onSelect: () => openOverlay(`/users/${u.id}`) }]} />
            )}
            emptyState={
              <EmptyState icon={<ShieldCheck className="size-5" />} title="No users yet" description="Invite staff to give them access to the store account." />
            }
          />
        )}
      </Card>
    </div>
  )
}
