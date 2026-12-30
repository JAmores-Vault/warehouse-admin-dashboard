import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import { Button, Calendar, Card, Flex, Grid, theme, Typography } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import type { ReactNode } from 'react'
import { VISUALLY_HIDDEN } from '../components/visuallyHidden'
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

/** One line per meeting, or fewer lines and a count when there are too many to fit. */
function getDayLines(meetings: readonly Meeting[]): string[] {
  const lines = meetings.map(({ startTime, title }) => `${startTime} ${title}`)
  if (lines.length <= MAX_LINES) return lines
  const shown = lines.slice(0, MAX_LINES - 1)
  return [...shown, `${lines.length - shown.length} more`]
}

function DayLine({ children }: { children: ReactNode }) {
  const { token } = theme.useToken()
  return (
    <li
      style={{
        // Keeps the hidden text in a count inside its own line.
        position: 'relative',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
        fontSize: token.fontSizeSM,
        marginBottom: token.marginXXS,
        paddingInline: token.paddingXXS,
        borderRadius: token.borderRadiusSM,
        background: token.colorFillSecondary,
      }}
    >
      {children}
    </li>
  )
}

interface DayMeetingsProps {
  meetings: readonly Meeting[]
  isWide: boolean
}

function DayMeetings({ meetings, isWide }: DayMeetingsProps) {
  const count = meetings.length
  if (count === 0) return null
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {isWide ? (
        // Lines can repeat and never keep state, so their position is a safe key.
        getDayLines(meetings).map((line, index) => <DayLine key={index}>{line}</DayLine>)
      ) : (
        <DayLine>
          {count}
          <span style={VISUALLY_HIDDEN}>{count === 1 ? ' meeting' : ' meetings'}</span>
        </DayLine>
      )}
    </ul>
  )
}

/**
 * Ant Design makes the grid of days a Tab stop, although no key does anything there.
 * React only sets the attribute when it creates the element, so this change stays.
 */
function removeGridFromTabOrder(region: HTMLElement | null): void {
  region?.querySelector('[tabindex="0"]')?.setAttribute('tabindex', '-1')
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
    <section ref={removeGridFromTabOrder} aria-label={`Calendar, ${formatMonth(selectedDay)}`}>
      <Card styles={{ body: { paddingBlock: 0, paddingInline: token.paddingSM } }}>
        <Calendar
          value={selectedDay}
          onChange={onSelectDay}
          headerRender={({ value, onChange }) => <CalendarHeader day={value} onChange={onChange} />}
          cellRender={(day) => <DayMeetings meetings={findMeetingsOnDay(meetings, toIsoDate(day))} isWide={isWide} />}
        />
      </Card>
    </section>
  )
}
