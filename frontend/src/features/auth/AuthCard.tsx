import { Card, Flex, Typography, theme } from 'antd'
import type { ReactNode } from 'react'

interface Props {
  title: string
  description?: string
  children: ReactNode
}

/** The centered card used by every page that works without signing in. */
export function AuthCard({ title, description, children }: Props) {
  const { token } = theme.useToken()

  return (
    <Flex
      align="center"
      justify="center"
      style={{
        boxSizing: 'border-box', // Keep the padding inside 100vh, so short pages do not scroll.
        minHeight: '100vh',
        padding: 16,
        background: token.colorBgLayout,
      }}
    >
      <Card style={{ width: '100%', maxWidth: 400 }}>
        <Typography.Title level={1} style={{ marginTop: 0, fontSize: token.fontSizeHeading3 }}>
          {title}
        </Typography.Title>
        {description && <Typography.Paragraph type="secondary">{description}</Typography.Paragraph>}
        {children}
      </Card>
    </Flex>
  )
}
