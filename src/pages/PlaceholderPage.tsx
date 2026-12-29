import { Card, Empty } from 'antd'
import { PageTitle } from '../components/PageTitle'

interface PlaceholderPageProps {
  title: string
  description: string
}

/** Stands in for a page until its milestone is built. */
export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <>
      <PageTitle>{title}</PageTitle>
      <Card>
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={description} />
      </Card>
    </>
  )
}
