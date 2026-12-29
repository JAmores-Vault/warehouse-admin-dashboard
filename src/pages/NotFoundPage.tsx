import { Result } from 'antd'
import { Link } from 'react-router'
import { PageTitle } from '../components/PageTitle'

export function NotFoundPage() {
  return (
    <Result
      status="404"
      title={<PageTitle>Page not found</PageTitle>}
      subTitle="The address may be mistyped, or the page may have moved."
      extra={<Link to="/">Back to dashboard</Link>}
    />
  )
}
