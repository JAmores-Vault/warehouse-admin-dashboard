import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import { Button, Calendar, Card, Flex, Grid, theme, Typography } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import type { CSSProperties } from 'react'
import { formatMonth, toIsoDate } from '../data/dates'
import type { Meeting } from '../data/types'
import { findMeetingsOnDay } from './meetingsByDate'

/** How many lines fit in a day without scrolling. */
const MAX_LINES = 3

interface CalendarHeaderProps {
  day: Dayjs
  onChange: (day: Dayjs) => void
}

/** Used instead of Ant Design's header, whose month and year lists have no labels. */
function CalendarHeader({ day, onChange }: CalendarHeaderProps) {
  const { token } = theme.useToken()
  return (
    <Flex align="center" gap="small" style={{ paddingBlock: token.paddingSM }}>
      <Button
        icon={<LeftOutlined />}
        aria-label="Previous month"
        onClick={() => onChange(day.subtract(1, 'month'))}
      />
      <Button icon={<RightOutlined />} aria-label="Next month" onClick={() => onChange(day.add(1, 'month'))} />
      <Button onClick={() => onChange(dayjs())}>Today</Button>
      <Typography.Text strong aria-live="polite" style={{ fontSize: token.fontSizeLG }}>
        {formatMonth(day)}
      </Typography.Text>
    </Flex>
  )
}

function getDayLines(meetings: readonly Meeting[], isWide: boolean): string[] {
  if (meetings.length === 0) return []
  if (!isWide) return [meetings.length === 1 ? '1 meeting' : `${meetings.length} meetings`]
  const lines = meetings.map(({ startTime, title }) => `${startTime} ${title}`)
  if (lines.length <= MAX_LINES) return lines
  const shown = lines.slice(0, MAX_LINES - 1)
  return [...shown, `${lines.length - shown.length} more`]
}

interface DayMeetingsProps {
  lines: readonly string[]
  isWide: boolean
}

function DayMeetings({ lines, isWide }: DayMeetingsProps) {
  const { token } = theme.useToken()
  if (lines.length === 0) return null
  // Titles are cut to one line. A count has no spare room for padding, and wraps if it must.
  const fit: CSSProperties = isWide
    ? { overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', paddingInline: token.paddingXXS }
    : { textAlign: 'center' }
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {lines.map((line, index) => (
        // Lines can repeat and never keep state, so their position is a safe key.
        <li
          key={index}
          style={{
            ...fit,
            fontSize: token.fontSizeSM,
            marginBottom: token.marginXXS,
            borderRadius: token.borderRadiusSM,
            background: token.colorFillSecondary,
          }}
        >
          {line}
        </li>
      ))}
    </ul>
  )
}

interface MeetingCalendarProps {
  meetings: readonly Meeting[]
  selectedDay: Dayjs
  onSelectDay: (day: Dayjs) => void
}

export function MeetingCalendar({ meetings, selectedDay, onSelectDay }: MeetingCalendarProps) {
  // Below this width a day is too narrow for a title. The list under the calendar has the details.
  const isWide = Grid.useBreakpoint().xl ?? false
  const { token } = theme.useToken()

  return (
    <Card styles={{ body: { paddingBlock: 0, paddingInline: token.paddingSM } }}>
      <Calendar
        value={selectedDay}
        onChange={onSelectDay}
        headerRender={({ value, onChange }) => <CalendarHeader day={value} onChange={onChange} />}
        cellRender={(day) => (
          <DayMeetings lines={getDayLines(findMeetingsOnDay(meetings, toIsoDate(day)), isWide)} isWide={isWide} />
        )}
      />
    </Card>
  )
}
