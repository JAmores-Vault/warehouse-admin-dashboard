import { PlusOutlined } from '@ant-design/icons'
import { Button, Flex } from 'antd'
import dayjs from 'dayjs'
import { useRef, useState } from 'react'
import { PageTitle } from '../components/PageTitle'
import { useConfirmDelete } from '../components/useConfirmDelete'
import { formatMonth, toIsoDate } from '../data/dates'
import type { Meeting } from '../data/types'
import { MeetingCalendar } from './MeetingCalendar'
import { MeetingList } from './MeetingList'
import { MeetingModal, type MeetingRequest } from './MeetingModal'
import { findMeetingsInMonth } from './meetingsByDate'
import { useMeetings } from './useMeetings'

export function CalendarPage() {
  const { meetings, deleteMeeting } = useMeetings()
  const scheduleButton = useRef<HTMLButtonElement>(null)
  const focusScheduleButton = () => scheduleButton.current?.focus()
  const confirmDelete = useConfirmDelete(focusScheduleButton)
  // Also decides which month the calendar and the list show.
  const [selectedDay, setSelectedDay] = useState(() => dayjs())
  // The request stays set while the pop-up closes, so its content does not vanish early.
  const [request, setRequest] = useState<MeetingRequest | null>(null)
  const [isOpen, setIsOpen] = useState(false)

  const openModal = (initialDetails: MeetingRequest['initialDetails']) => {
    setRequest((previous) => ({ number: (previous?.number ?? 0) + 1, initialDetails }))
    setIsOpen(true)
  }

  const handleDelete = ({ id, title }: Meeting) =>
    confirmDelete({
      title: `Delete ${title}?`,
      content: 'This cannot be undone.',
      onDelete: () => deleteMeeting(id),
      successText: 'Meeting deleted.',
    })

  return (
    <>
      <Flex justify="space-between" align="start" gap="small" wrap>
        <PageTitle>Calendar</PageTitle>
        <Button
          ref={scheduleButton}
          type="primary"
          icon={<PlusOutlined aria-hidden />}
          onClick={() => openModal({ date: toIsoDate(selectedDay) })}
        >
          Schedule meeting
        </Button>
      </Flex>
      <MeetingCalendar meetings={meetings} selectedDay={selectedDay} onSelectDay={setSelectedDay} />
      <MeetingList
        month={formatMonth(selectedDay)}
        meetings={findMeetingsInMonth(meetings, toIsoDate(selectedDay))}
        onEdit={openModal}
        onDelete={handleDelete}
      />
      {request && (
        <MeetingModal
          request={request}
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          // Shows the saved meeting, even when it is in another month.
          onSaved={({ date }) => setSelectedDay(dayjs(date))}
          onMissing={focusScheduleButton}
        />
      )}
    </>
  )
}
