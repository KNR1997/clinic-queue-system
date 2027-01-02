import { PlusOutlined } from '@ant-design/icons'
import {
  Alert,
  App,
  Button,
  Card,
  Drawer,
  Flex,
  Popconfirm,
  Table,
  Tag,
  Typography,
  type TableProps,
} from 'antd'
import { useState } from 'react'
import { getErrorMessage } from '@/lib/http'
import { useEditStaff, useStaff } from './hooks'
import { StaffForm } from './StaffForm'
import type { StaffMember } from './types'

export default function StaffPage() {
  const { message } = App.useApp()
  const { data: staff, isPending, isFetching, error, refetch } = useStaff()
  const editStaff = useEditStaff()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editing, setEditing] = useState<StaffMember | null>(null)

  const openForm = (member: StaffMember | null) => {
    setEditing(member)
    setIsFormOpen(true)
  }

  const setActive = async (member: StaffMember, active: boolean) => {
    try {
      await editStaff.mutateAsync({ userId: member.user_id, changes: { active } })
      message.success(`${active ? 'Reactivated' : 'Deactivated'} ${member.name}`)
    } catch (e) {
      message.error(getErrorMessage(e))
    }
  }

  const columns: TableProps<StaffMember>['columns'] = [
    {
      title: 'Name',
      key: 'name',
      render: (_, member) => (
        <>
          <div>{member.name}</div>
          <Typography.Text type="secondary">{member.email}</Typography.Text>
        </>
      ),
    },
    { title: 'Role', dataIndex: 'role' },
    { title: 'Room', dataIndex: 'room' },
    {
      title: 'Status',
      dataIndex: 'active',
      render: (active: boolean) => (
        <Tag color={active ? 'green' : 'default'}>{active ? 'Active' : 'Inactive'}</Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, member) => (
        <Flex gap={8}>
          <Button size="small" aria-label={`Edit ${member.name}`} onClick={() => openForm(member)}>
            Edit
          </Button>
          {member.active ? (
            <Popconfirm
              title={`Deactivate ${member.name}?`}
              description="They are signed out now and cannot sign in again until reactivated."
              okText="Deactivate"
              okButtonProps={{ danger: true }}
              onConfirm={() => setActive(member, false)}
            >
              <Button size="small" danger aria-label={`Deactivate ${member.name}`}>
                Deactivate
              </Button>
            </Popconfirm>
          ) : (
            <Button
              size="small"
              aria-label={`Reactivate ${member.name}`}
              onClick={() => setActive(member, true)}
            >
              Reactivate
            </Button>
          )}
        </Flex>
      ),
    },
  ]

  return (
    <Flex vertical gap={16}>
      <Flex justify="space-between" align="center" wrap gap={8}>
        <Typography.Title level={1} style={{ margin: 0, fontSize: 24 }}>
          Staff
        </Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => openForm(null)}>
          Add staff
        </Button>
      </Flex>

      {error ? (
        <Alert
          type="error"
          showIcon
          title={getErrorMessage(error)}
          action={
            <Button size="small" loading={isFetching} onClick={() => refetch()}>
              Try again
            </Button>
          }
        />
      ) : (
        <Card styles={{ body: { padding: 0 } }}>
          <Table<StaffMember>
            rowKey="user_id"
            columns={columns}
            dataSource={staff}
            loading={isPending}
            scroll={{ x: 'max-content' }}
            pagination={{ hideOnSinglePage: true }}
          />
        </Card>
      )}

      <Drawer
        title={editing ? 'Edit staff' : 'Add staff'}
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        // Start with a fresh form each time.
        destroyOnHidden
      >
        <StaffForm member={editing} onDone={() => setIsFormOpen(false)} />
      </Drawer>
    </Flex>
  )
}
