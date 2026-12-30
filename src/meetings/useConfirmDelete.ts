import { App } from 'antd'
import type { Meeting } from '../data/types'
import { useMeetings } from './useMeetings'

/**
 * Asks before deleting a meeting. The deleted entry takes the focused button with it,
 * so onDeleted runs once the dialog has closed and should move focus somewhere that remains.
 */
export function useConfirmDelete(onDeleted: () => void): (meeting: Meeting) => void {
  const { deleteMeeting } = useMeetings()
  const { message, modal } = App.useApp()

  return ({ id, title }) => {
    let isDeleted = false
    modal.confirm({
      title: `Delete ${title}?`,
      content: 'This cannot be undone.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: () => {
        isDeleted = true
        if (deleteMeeting(id)) message.success('Meeting deleted.')
      },
      afterClose: () => {
        if (isDeleted) onDeleted()
      },
    })
  }
}
