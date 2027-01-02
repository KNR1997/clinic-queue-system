import { Flex, Layout, Typography, theme } from 'antd'
import { Suspense } from 'react'
import { Outlet } from 'react-router'
import { APP_TITLE } from '@/appTitle'
import { PageLoader } from '@/pages/PageLoader'
import { AccountBar } from './AccountBar'

/** One narrow column without a sidebar, because patients mostly use phones. */
export function PatientLayout() {
  const { token } = theme.useToken()

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Header
        style={{
          background: token.colorBgContainer,
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
        }}
      >
        <Flex align="center" justify="space-between" style={{ height: '100%' }}>
          <Typography.Text strong>{APP_TITLE}</Typography.Text>
          <AccountBar />
        </Flex>
      </Layout.Header>
      <Layout.Content style={{ width: '100%', maxWidth: 640, margin: '0 auto', padding: 16 }}>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </Layout.Content>
    </Layout>
  )
}
