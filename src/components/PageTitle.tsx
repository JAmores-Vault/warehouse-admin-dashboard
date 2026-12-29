import { Typography } from 'antd'

const APP_NAME = 'Warehouse Admin'

/** The page's main heading. Also sets the browser tab title. */
export function PageTitle({ children }: { children: string }) {
  return (
    <>
      <title>{`${children} | ${APP_NAME}`}</title>
      <Typography.Title level={1} style={{ fontSize: 28, marginTop: 0 }}>
        {children}
      </Typography.Title>
    </>
  )
}
