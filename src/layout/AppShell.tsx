import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons'
import { Button, Flex, Layout, Menu, theme, Typography } from 'antd'
import { useState } from 'react'
import { Link, matchPath, Outlet, useLocation } from 'react-router'
import { ThemeSwitch } from '../components/ThemeSwitch'
import { PAGES } from '../pages/pages'
import './AppShell.css'

// Matches Ant Design's "lg" breakpoint, which the sidebar uses for later resizes.
const NARROW_QUERY = '(max-width: 991.98px)'
const SIDEBAR_WIDTH = 220

function findCurrentPath(pathname: string): string | undefined {
  return PAGES.find(({ path }) => matchPath(path, pathname))?.path
}

// Arrow keys move between links once the menu has focus, so links are not extra tab stops.
function buildMenuItems(currentPath: string | undefined) {
  return PAGES.map(({ path, title, Icon }) => ({
    key: path,
    icon: <Icon aria-hidden />,
    label: (
      <Link to={path} tabIndex={-1} aria-current={path === currentPath ? 'page' : undefined}>
        {title}
      </Link>
    ),
  }))
}

export function AppShell() {
  const [isCollapsed, setIsCollapsed] = useState(() => window.matchMedia(NARROW_QUERY).matches)
  const currentPath = findCurrentPath(useLocation().pathname)
  const { token } = theme.useToken()
  const border = `1px solid ${token.colorBorderSecondary}`

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Layout.Header
        style={{ background: token.colorBgContainer, borderBottom: border, paddingInline: token.padding }}
      >
        <Flex align="center" gap="small" style={{ height: '100%' }}>
          <Button
            type="text"
            aria-label={isCollapsed ? 'Expand navigation' : 'Collapse navigation'}
            aria-expanded={!isCollapsed}
            icon={isCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setIsCollapsed(!isCollapsed)}
          />
          <Typography.Text strong style={{ flex: 1, fontSize: token.fontSizeLG }}>
            Warehouse Admin
          </Typography.Text>
          <ThemeSwitch />
        </Flex>
      </Layout.Header>
      <Layout>
        <Layout.Sider
          theme="light"
          width={SIDEBAR_WIDTH}
          breakpoint="lg"
          trigger={null}
          collapsible
          collapsed={isCollapsed}
          onCollapse={setIsCollapsed}
          style={{ borderInlineEnd: border }}
        >
          <nav aria-label="Main" className="main-nav">
            <Menu
              mode="inline"
              items={buildMenuItems(currentPath)}
              selectedKeys={currentPath ? [currentPath] : []}
              style={{ borderInlineEnd: 0 }}
            />
          </nav>
        </Layout.Sider>
        <Layout.Content style={{ padding: token.paddingLG }}>
          <Outlet />
        </Layout.Content>
      </Layout>
    </Layout>
  )
}
