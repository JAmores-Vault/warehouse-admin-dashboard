import { DeleteOutlined, EditOutlined } from '@ant-design/icons'
import { Button, Card, Empty, Flex, theme, Typography } from 'antd'
import { useId } from 'react'
import { formatDate } from '../data/dates'
import { findSupplier } from '../data/suppliers'
import type { Meeting } from '../data/types'

interface MeetingActions {
  onEdit: (meeting: Meeting) => void
  onDelete: (meeting: Meeting) => void
}

const DATE_COLUMN_WIDTH = 120

function MeetingItem({ meeting, onEdit, onDelete }: MeetingActions & { meeting: Meeting }) {
  const { title, date, startTime, endTime, supplierId, notes } = meeting
  const { token } = theme.useToken()
  const supplier = findSupplier(supplierId)
  // Titles can repeat, so the date and time say which meeting a button belongs to.
  const description = `${title}, ${formatDate(date)} at ${startTime}`

  return (
    <li style={{ padding: token.padding, borderTop: `1px solid ${token.colorBorderSecondary}` }}>
      <Flex gap="middle" align="start">
        <Flex vertical style={{ width: DATE_COLUMN_WIDTH, flexShrink: 0 }}>
          <Typography.Text>{formatDate(date)}</Typography.Text>
          <Typography.Text type="secondary">{`${startTime} to ${endTime}`}</Typography.Text>
        </Flex>
        <Flex vertical style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
          <Typography.Title level={3} style={{ fontSize: token.fontSize, lineHeight: token.lineHeight, margin: 0 }}>
            {title}
          </Typography.Title>
          {supplier && <Typography.Text>{supplier.name}</Typography.Text>}
          {notes && (
            <Typography.Text type="secondary" style={{ whiteSpace: 'pre-line' }}>
              {notes}
            </Typography.Text>
          )}
        </Flex>
        <Flex gap="small">
          <Button icon={<EditOutlined />} aria-label={`Edit ${description}`} onClick={() => onEdit(meeting)} />
          <Button
            danger
            icon={<DeleteOutlined />}
            aria-label={`Delete ${description}`}
            onClick={() => onDelete(meeting)}
          />
        </Flex>
      </Flex>
    </li>
  )
}

interface MeetingListProps extends MeetingActions {
  /** Such as "March 2026". */
  month: string
  meetings: readonly Meeting[]
}

/** Every action lives here because Ant Design's calendar days cannot be reached by keyboard. */
export function MeetingList({ month, meetings, onEdit, onDelete }: MeetingListProps) {
  const headingId = useId()
  const { token } = theme.useToken()

  return (
    <section aria-labelledby={headingId}>
      <Typography.Title id={headingId} level={2} style={{ fontSize: token.fontSizeHeading4 }}>
        {`Meetings in ${month}`}
      </Typography.Title>
      <Card styles={{ body: { padding: 0 } }}>
        {meetings.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={`No meetings in ${month}.`}
            style={{ paddingBlock: token.padding }}
          />
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {meetings.map((meeting) => (
              <MeetingItem key={meeting.id} meeting={meeting} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </ul>
        )}
      </Card>
    </section>
  )
}
