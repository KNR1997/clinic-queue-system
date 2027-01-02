import { Alert, App, Button, Flex, Form, Input, InputNumber, Select } from 'antd'
import { useState } from 'react'
import { getErrorMessage, getFieldErrors } from '@/lib/http'
import { useAddStaff, useEditStaff } from './hooks'
import type { NewStaffMember, StaffMember, StaffRole } from './types'

interface Props {
  /** The person to edit, or null to add someone. */
  member: StaffMember | null
  onDone: () => void
}

const roleOptions: { value: StaffRole; label: string }[] = [
  { value: 'Receptionist', label: 'Receptionist' },
  { value: 'Doctor', label: 'Doctor' },
  { value: 'Admin', label: 'Admin' },
]

// The limits match the API, which checks them again.
export function StaffForm({ member, onDone }: Props) {
  const [form] = Form.useForm<NewStaffMember>()
  const isDoctor = Form.useWatch('role', form) === 'Doctor'
  const { message } = App.useApp()
  const addStaff = useAddStaff()
  const editStaff = useEditStaff()
  const [error, setError] = useState<string | null>(null)

  const onFinish = async (values: NewStaffMember) => {
    setError(null)
    try {
      // Hidden fields are left out of values, so only doctors send a room.
      if (member) await editStaff.mutateAsync({ userId: member.user_id, changes: values })
      else await addStaff.mutateAsync(values)
      message.success(member ? `Saved ${values.name}` : `Added ${values.name}`)
      onDone()
    } catch (e) {
      const fieldErrors = getFieldErrors(e)
      if (fieldErrors.length > 0) {
        form.setFields(fieldErrors as Parameters<typeof form.setFields>[0])
      } else {
        setError(getErrorMessage(e))
      }
    }
  }

  return (
    <Form<NewStaffMember>
      form={form}
      layout="vertical"
      onFinish={onFinish}
      initialValues={
        member
          ? { ...member, room: member.room ?? undefined }
          : { role: 'Receptionist', slot_minutes: 15 }
      }
    >
      {error && <Alert type="error" showIcon style={{ marginBottom: 16 }} title={error} />}

      <Form.Item
        name="name"
        label="Name"
        rules={[
          { required: true, whitespace: true, message: 'Enter a name' },
          { max: 100, message: 'Use up to 100 characters' },
        ]}
      >
        <Input autoComplete="off" />
      </Form.Item>
      <Form.Item
        name="email"
        label="Email"
        rules={[{ required: true, type: 'email', message: 'Enter a valid email' }]}
      >
        <Input autoComplete="off" />
      </Form.Item>
      {!member && (
        <Form.Item
          name="password"
          label="Password"
          extra="They sign in with this. Use at least 8 characters."
          rules={[{ required: true, min: 8, max: 128, message: 'Use 8 to 128 characters' }]}
        >
          <Input.Password autoComplete="new-password" />
        </Form.Item>
      )}
      <Form.Item
        name="role"
        label="Role"
        extra={member && isDoctor ? 'A doctor’s role cannot be changed.' : undefined}
      >
        <Select
          disabled={Boolean(member && isDoctor)}
          // Nobody can become a doctor later, because bookings depend on the doctor record.
          options={
            member && !isDoctor ? roleOptions.filter((o) => o.value !== 'Doctor') : roleOptions
          }
        />
      </Form.Item>
      {isDoctor && (
        <Form.Item
          name="room"
          label="Room"
          extra="Shown on the waiting room screen."
          rules={[
            { required: true, whitespace: true, message: 'Enter a room' },
            { max: 50, message: 'Use up to 50 characters' },
          ]}
        >
          <Input />
        </Form.Item>
      )}
      {isDoctor && !member && (
        <Form.Item
          name="slot_minutes"
          label="Minutes per visit"
          extra="The length of each booking slot."
          rules={[
            {
              required: true,
              type: 'integer',
              min: 1,
              max: 480,
              message: 'Enter a whole number from 1 to 480',
            },
          ]}
        >
          <InputNumber style={{ width: '100%' }} />
        </Form.Item>
      )}

      <Flex justify="end" gap={8}>
        <Button onClick={onDone}>Cancel</Button>
        <Button
          type="primary"
          htmlType="submit"
          loading={addStaff.isPending || editStaff.isPending}
        >
          {member ? 'Save' : 'Add'}
        </Button>
      </Flex>
    </Form>
  )
}
