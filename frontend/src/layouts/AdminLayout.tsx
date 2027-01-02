import {
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  MoonOutlined,
  SunOutlined,
  UserOutlined,
} from '@ant-design/icons'
import {
  Avatar,
  Button,
  Dropdown,
  Flex,
  Grid,
  Layout,
  Menu,
  Tooltip,
  Typography,
  theme,
  type MenuProps,
} from 'antd'
import { Suspense, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { env } from '@/config/env'
import { useAuth } from '@/features/auth/AuthContext'
import { PageLoader } from '@/pages/PageLoader'
import { navItems, type NavItem } from '@/router/navigation'
import { useThemeMode } from '@/theme/ThemeModeContext'

const { Header, Sider, Content } = Layout

type MenuItem = Required<MenuProps>['items'][number]

function toMenuItems(items: NavItem[]): MenuItem[] {
  return items.map((item) => ({
    key: item.path,
    icon: item.icon,
    label: item.label,
    children: item.children ? toMenuItems(item.children) : undefined,
  }))
}

/** Longest nav path that prefixes the current URL, so /users/42 still highlights "Users". */
function findSelectedKey(pathname: string, items: NavItem[]): string {
  const flat = items.flatMap((i) => [i, ...(i.children ?? [])])
  const match = flat
    .filter((i) => (i.path === '/' ? pathname === '/' : pathname.startsWith(i.path)))
    .sort((a, b) => b.path.length - a.path.length)[0]
  return match?.path ?? '/'
}

export function AdminLayout() {
  const screens = Grid.useBreakpoint()
  const isMobile = !screens.lg
  const [collapsed, setCollapsed] = useState(false)
  const { token } = theme.useToken()
  const { mode, toggle } = useThemeMode()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  // On small screens the sider starts hidden and overlays content when opened.
  const siderCollapsed = isMobile ? !collapsed : collapsed

  const userMenu: MenuProps['items'] = [
    { key: 'logout', icon: <LogoutOutlined />, label: 'Log out', onClick: logout },
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        theme="light"
        collapsible
        trigger={null}
        collapsed={siderCollapsed}
        collapsedWidth={isMobile ? 0 : 80}
        width={220}
        style={{
          borderRight: `1px solid ${token.colorBorderSecondary}`,
          ...(isMobile && { position: 'fixed', height: '100vh', zIndex: 100 }),
        }}
      >
        <Flex
          align="center"
          justify="center"
          style={{ height: 64, fontWeight: 600, fontSize: 16, whiteSpace: 'nowrap' }}
        >
          {siderCollapsed ? 'AP' : env.appTitle}
        </Flex>
        <Menu
          theme="light"
          mode="inline"
          selectedKeys={[findSelectedKey(pathname, navItems)]}
          items={toMenuItems(navItems)}
          style={{ borderInlineEnd: 'none' }}
          onClick={({ key }) => {
            navigate(key)
            if (isMobile) setCollapsed(false)
          }}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: token.colorBgContainer,
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 10,
          }}
        >
          <Button
            type="text"
            aria-label="Toggle sidebar"
            icon={siderCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed((c) => !c)}
          />
          <Flex align="center" gap={8}>
            <Tooltip title={mode === 'dark' ? 'Light mode' : 'Dark mode'}>
              <Button
                type="text"
                aria-label="Toggle theme"
                icon={mode === 'dark' ? <SunOutlined /> : <MoonOutlined />}
                onClick={toggle}
              />
            </Tooltip>
            <Dropdown menu={{ items: userMenu }} placement="bottomRight" trigger={['click']}>
              <Button type="text" style={{ height: 'auto', padding: '4px 8px' }}>
                <Flex align="center" gap={8}>
                  <Avatar size="small" icon={<UserOutlined />} />
                  {!isMobile && <Typography.Text>{user?.name ?? 'Account'}</Typography.Text>}
                </Flex>
              </Button>
            </Dropdown>
          </Flex>
        </Header>

        <Content style={{ padding: isMobile ? 16 : 24 }}>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </Content>
      </Layout>
    </Layout>
  )
}
