import { Button, Result } from 'antd'
import { useEffect } from 'react'
import { useRouteError } from 'react-router'
import { PageTitle } from './PageTitle'

export function RouteError() {
  const error = useRouteError()

  useEffect(() => {
    console.error('Page failed to render.', error)
  }, [error])

  return (
    <Result
      status="error"
      title={<PageTitle>Something went wrong</PageTitle>}
      subTitle="This page could not be shown. Reloading usually fixes it."
      extra={
        <Button type="primary" onClick={() => window.location.reload()}>
          Reload page
        </Button>
      }
    />
  )
}
