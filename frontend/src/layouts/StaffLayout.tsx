import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons'
import { Button, Flex, Grid, Layout, Menu, theme } from 'antd'
import { Suspense, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { APP_TITLE } from '@/appTitle'
import { PageLoader } from '@/pages/PageLoader'
import type { NavItem } from '@/router/navigation'
import { AccountBar } from './AccountBar'

const { Header, Sider, Content } = Layout

/** Longest menu path that starts the current URL, so /admin/staff/42 still highlights "Staff". */
function findSelectedKey(pathname: string, items: NavItem[]) {
  return items
    .map((item) => item.path)
    .filter((path) => pathname.startsWith(path))
    .sort((a, b) => b.length - a.length)[0]
}

/** Sidebar, header and content for staff, who mostly use desktops. */
export function StaffLayout({ navItems }: { navItems: NavItem[] }) {
  const screens = Grid.useBreakpoint()
  const isMobile = !screens.lg
  const [collapsed, setCollapsed] = useState(false)
  const { token } = theme.useToken()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  // On small screens the sider starts hidden and overlays content when opened.
  const siderCollapsed = isMobile ? !collapsed : collapsed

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
          {siderCollapsed ? 'CQ' : APP_TITLE}
        </Flex>
        <Menu
          theme="light"
          mode="inline"
          selectedKeys={[findSelectedKey(pathname, navItems)]}
          items={navItems.map(({ path, label, icon }) => ({ key: path, label, icon }))}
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
          <AccountBar />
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
