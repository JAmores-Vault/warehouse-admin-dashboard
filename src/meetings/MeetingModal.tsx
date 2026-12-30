import { App, Modal, type InputRef } from 'antd'
import { useRef } from 'react'
import type { Meeting, MeetingDetails } from '../data/types'
import { MeetingForm } from './MeetingForm'
import { useMeetings } from './useMeetings'

/** What the pop-up was opened for. */
export interface MeetingRequest {
  /** Different every time the pop-up opens, so each opening gets a fresh form. */
  number: number
  /** The meeting to edit, or only a date to schedule a new one. */
  initialDetails: Meeting | Pick<Meeting, 'date'>
}

interface MeetingModalProps {
  request: MeetingRequest
  isOpen: boolean
  onClose: () => void
  onSaved: (details: MeetingDetails) => void
  /** Runs once the pop-up is gone, when the edited meeting no longer exists. */
  onMissing: () => void
}

/** Schedules a new meeting or edits an existing one. */
export function MeetingModal({ request, isOpen, onClose, onSaved, onMissing }: MeetingModalProps) {
  const { meetings, addMeeting, updateMeeting } = useMeetings()
  const { message } = App.useApp()
  // A ref changes at once, so it also stops a second click that lands before the pop-up closes.
  const lastSubmitted = useRef<number | null>(null)

  const titleInput = useRef<InputRef>(null)

  const { number, initialDetails } = request
  const editedId = 'id' in initialDetails ? initialDetails.id : null
  const isMissing = editedId !== null && !meetings.some(({ id }) => id === editedId)

  const handleSubmit = (details: MeetingDetails) => {
    if (lastSubmitted.current === number) return
    lastSubmitted.current = number
    onClose()
    if (isMissing) {
      message.error('This meeting was deleted in another tab.')
      return
    }
    const isSaved = editedId === null ? addMeeting(details) : updateMeeting(editedId, details)
    if (isSaved) message.success(editedId === null ? 'Meeting scheduled.' : 'Meeting updated.')
    onSaved(details)
  }

  // The pop-up would start on its Close button. Leaves alone anyone who is already in the form.
  const focusTitle = () => {
    if (!document.activeElement?.closest('form')) titleInput.current?.focus()
  }

  return (
    <Modal
      title={editedId === null ? 'Schedule meeting' : 'Edit meeting'}
      open={isOpen}
      onCancel={onClose}
      afterClose={() => {
        if (isMissing) onMissing()
      }}
      afterOpenChange={(isNowOpen) => {
        if (isNowOpen) focusTitle()
      }}
      footer={null}
      destroyOnHidden
    >
      <MeetingForm
        key={`${editedId ?? 'new'}-${number}`}
        initialDetails={initialDetails}
        submitLabel={editedId === null ? 'Save meeting' : 'Save changes'}
        onSubmit={handleSubmit}
        onCancel={onClose}
        titleRef={titleInput}
      />
    </Modal>
  )
}
