import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons'
import { App, Button, Card, Flex, Input, Popconfirm, Table, Tag, Typography } from 'antd'
import type { TableProps } from 'antd'
import dayjs from 'dayjs'
import { useState } from 'react'
import { getErrorMessage } from '@/lib/http'
import { useDeleteUser, useUsers } from './hooks'
import type { User, UserRole } from './types'
import { UserFormDrawer } from './UserFormDrawer'

const roleColor: Record<UserRole, string> = { admin: 'red', editor: 'blue', viewer: 'default' }

export default function UsersPage() {
  const { message } = App.useApp()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [search, setSearch] = useState('')
  const [drawer, setDrawer] = useState<{ open: boolean; user: User | null }>({
    open: false,
    user: null,
  })

  const { data, isFetching, error } = useUsers({ page, pageSize, search })
  const deleteUser = useDeleteUser()

  const onDelete = async (user: User) => {
    try {
      await deleteUser.mutateAsync(user.id)
      message.success(`Deleted ${user.name}`)
    } catch (e) {
      message.error(getErrorMessage(e))
    }
  }

  const columns: TableProps<User>['columns'] = [
    { title: 'Name', dataIndex: 'name' },
    { title: 'Email', dataIndex: 'email', responsive: ['md'] },
    {
      title: 'Role',
      dataIndex: 'role',
      render: (role: UserRole) => <Tag color={roleColor[role]}>{role}</Tag>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      responsive: ['sm'],
      render: (status: User['status']) => (
        <Tag color={status === 'active' ? 'green' : 'default'}>{status}</Tag>
      ),
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      responsive: ['lg'],
      render: (v: string) => dayjs(v).format('YYYY-MM-DD'),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      render: (_, user) => (
        <Flex gap={4} justify="end">
          <Button
            type="text"
            icon={<EditOutlined />}
            aria-label={`Edit ${user.name}`}
            onClick={() => setDrawer({ open: true, user })}
          />
          <Popconfirm
            title="Delete this user?"
            okButtonProps={{ danger: true }}
            onConfirm={() => onDelete(user)}
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              aria-label={`Delete ${user.name}`}
            />
          </Popconfirm>
        </Flex>
      ),
    },
  ]

  return (
    <Flex vertical gap={16}>
      <Flex justify="space-between" align="center" wrap gap={8}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Users
        </Typography.Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setDrawer({ open: true, user: null })}
        >
          New user
        </Button>
      </Flex>

      <Card>
        <Input.Search
          placeholder="Search name or email"
          allowClear
          style={{ maxWidth: 320, marginBottom: 16 }}
          onSearch={(value) => {
            setSearch(value.trim())
            setPage(1)
          }}
        />
        {error && (
          <Typography.Paragraph type="danger">{getErrorMessage(error)}</Typography.Paragraph>
        )}
        <Table<User>
          rowKey="id"
          columns={columns}
          dataSource={data?.items}
          loading={isFetching}
          scroll={{ x: 'max-content' }}
          pagination={{
            current: page,
            pageSize,
            total: data?.total,
            showSizeChanger: true,
            showTotal: (total) => `${total} users`,
            onChange: (p, ps) => {
              setPage(ps !== pageSize ? 1 : p)
              setPageSize(ps)
            },
          }}
        />
      </Card>

      <UserFormDrawer
        open={drawer.open}
        user={drawer.user}
        onClose={() => setDrawer({ open: false, user: null })}
      />
    </Flex>
  )
}
