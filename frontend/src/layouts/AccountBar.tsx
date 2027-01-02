import { LogoutOutlined, MoonOutlined, SunOutlined, UserOutlined } from '@ant-design/icons'
import {
  App,
  Avatar,
  Button,
  Dropdown,
  Flex,
  Grid,
  Tooltip,
  Typography,
  type MenuProps,
} from 'antd'
import { useAuth } from '@/features/auth/AuthContext'
import { getErrorMessage } from '@/lib/http'
import { useThemeMode } from '@/theme/ThemeModeContext'

/** The theme switch and account menu, shown in the header of every signed-in page. */
export function AccountBar() {
  const screens = Grid.useBreakpoint()
  const { mode, toggle } = useThemeMode()
  const { user, signOut } = useAuth()
  const { message } = App.useApp()

  const onSignOut = async () => {
    try {
      await signOut()
    } catch (e) {
      // Say so, because on a shared computer the session is still open.
      message.error(`You are still signed in. ${getErrorMessage(e)}`)
    }
  }

  const items: MenuProps['items'] = [
    { key: 'sign-out', icon: <LogoutOutlined />, label: 'Sign out', onClick: onSignOut },
  ]

  return (
    <Flex align="center" gap={8}>
      <Tooltip title={mode === 'dark' ? 'Light mode' : 'Dark mode'}>
        <Button
          type="text"
          aria-label="Toggle theme"
          icon={mode === 'dark' ? <SunOutlined /> : <MoonOutlined />}
          onClick={toggle}
        />
      </Tooltip>
      <Dropdown menu={{ items }} placement="bottomRight" trigger={['click']}>
        <Button
          type="text"
          aria-label={`Account: ${user?.name}`}
          style={{ height: 'auto', padding: '4px 8px' }}
        >
          <Flex align="center" gap={8}>
            <Avatar size="small" icon={<UserOutlined />} />
            {screens.lg && <Typography.Text>{user?.name}</Typography.Text>}
          </Flex>
        </Button>
      </Dropdown>
    </Flex>
  )
}
