import { App } from 'antd'
import type { Shipment } from '../data/types'
import { useShipments } from './useShipments'

/**
 * Asks before deleting a shipment. The deleted row takes the focused button with it,
 * so onDeleted runs once the dialog has closed and should move focus somewhere that remains.
 */
export function useConfirmDelete(onDeleted: () => void): (shipment: Shipment) => void {
  const { deleteShipment } = useShipments()
  const { message, modal } = App.useApp()

  return ({ id }) => {
    let isDeleted = false
    modal.confirm({
      title: `Delete shipment ${id}?`,
      content: 'Inventory will be updated to match. This cannot be undone.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: () => {
        isDeleted = true
        if (deleteShipment(id)) message.success(`Shipment ${id} deleted.`)
      },
      afterClose: () => {
        if (isDeleted) onDeleted()
      },
    })
  }
}
