import { App } from 'antd'

interface DeleteRequest {
  /** The question, such as "Delete shipment SHP-1001?" */
  title: string
  content: string
  /** Returns whether the change was saved. */
  onDelete: () => boolean
  /** Shown only when the change was saved. */
  successText: string
}

/**
 * Asks before deleting something. What is deleted takes the focused button with it,
 * so onDeleted runs once the dialog has closed and should move focus somewhere that remains.
 */
export function useConfirmDelete(onDeleted: () => void): (request: DeleteRequest) => void {
  const { message, modal } = App.useApp()

  return ({ title, content, onDelete, successText }) => {
    let isDeleted = false
    modal.confirm({
      title,
      content,
      okText: 'Delete',
      okButtonProps: { danger: true },
      // Pressing Enter twice on a delete button must not delete anything.
      focusable: { autoFocusButton: 'cancel' },
      onOk: () => {
        isDeleted = true
        if (onDelete()) message.success(successText)
      },
      afterClose: () => {
        if (isDeleted) onDeleted()
      },
    })
  }
}
