import { App, Button, Drawer, Flex, Form, Input, Select } from 'antd'
import { useEffect } from 'react'
import { getErrorMessage } from '@/lib/http'
import { useSaveUser } from './hooks'
import type { User, UserInput } from './types'

interface Props {
  open: boolean
  /** null = create mode */
  user: User | null
  onClose: () => void
}

const roleOptions = [
  { value: 'admin', label: 'Admin' },
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
]

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'disabled', label: 'Disabled' },
]

export function UserFormDrawer({ open, user, onClose }: Props) {
  const [form] = Form.useForm<UserInput>()
  const { message } = App.useApp()
  const save = useSaveUser()

  useEffect(() => {
    if (!open) return
    if (user) form.setFieldsValue(user)
    else form.resetFields()
  }, [open, user, form])

  const onFinish = async (input: UserInput) => {
    try {
      await save.mutateAsync({ id: user?.id, input })
      message.success(user ? 'User updated' : 'User created')
      onClose()
    } catch (e) {
      message.error(getErrorMessage(e))
    }
  }

  return (
    <Drawer
      title={user ? 'Edit user' : 'New user'}
      open={open}
      onClose={onClose}
      size={480}
      forceRender
      footer={
        <Flex justify="end" gap={8}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="primary" loading={save.isPending} onClick={() => form.submit()}>
            Save
          </Button>
        </Flex>
      }
    >
      <Form<UserInput>
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{ role: 'viewer', status: 'active' }}
      >
        <Form.Item name="name" label="Name" rules={[{ required: true, whitespace: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
          <Input />
        </Form.Item>
        <Form.Item name="role" label="Role" rules={[{ required: true }]}>
          <Select options={roleOptions} />
        </Form.Item>
        <Form.Item name="status" label="Status" rules={[{ required: true }]}>
          <Select options={statusOptions} />
        </Form.Item>
      </Form>
    </Drawer>
  )
}
