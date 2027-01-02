import type { ThemeConfig } from 'antd'

/**
 * Brand customization lives here. Change colorPrimary and friends to rebrand the whole app.
 * Full token list: https://ant.design/docs/react/customize-theme
 */
export const brandTokens: ThemeConfig['token'] = {
  colorPrimary: '#1677ff',
  borderRadius: 8,
}

export const componentTokens: ThemeConfig['components'] = {
  Layout: {
    headerPadding: '0 16px',
  },
}
