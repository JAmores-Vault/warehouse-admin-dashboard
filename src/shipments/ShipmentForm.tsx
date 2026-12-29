import { Button, DatePicker, Flex, Form, InputNumber, Select } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import type { KeyboardEvent } from 'react'
import { PRODUCTS } from '../data/products'
import { SUPPLIERS } from '../data/suppliers'
import { SHIPMENT_STATUSES, type ShipmentDetails } from '../data/types'
import { toFormValues, toShipmentDetails, type ShipmentFormValues } from './shipmentFormValues'

const MIN_QUANTITY = 1
const FULL_WIDTH = { width: '100%' }

const SUPPLIER_OPTIONS = SUPPLIERS.map(({ id, name }) => ({ value: id, label: name }))
const PRODUCT_OPTIONS = PRODUCTS.map(({ id, name }) => ({ value: id, label: name }))
const STATUS_OPTIONS = SHIPMENT_STATUSES.map((status) => ({ value: status, label: status }))
const NEW_SHIPMENT: Partial<ShipmentFormValues> = { status: 'Ordered' }

/** Enter confirms a typed date. Without this, the browser would submit the form as well. */
function keepEnterInField(event: KeyboardEvent): void {
  if (event.key === 'Enter') event.preventDefault()
}

interface DateFieldProps {
  name: 'expectedDate' | 'receivedDate'
  label: string
  /** Shown when no date is chosen. */
  message: string
  maxDate?: Dayjs
}

function DateField({ name, label, message, maxDate }: DateFieldProps) {
  return (
    <Form.Item name={name} label={label} rules={[{ required: true, message }]}>
      <DatePicker onKeyDown={keepEnterInField} maxDate={maxDate} style={FULL_WIDTH} />
    </Form.Item>
  )
}

interface ShipmentFormProps {
  /** The shipment being edited. Leave out to log a new one. */
  initialDetails?: ShipmentDetails
  submitLabel: string
  onSubmit: (details: ShipmentDetails) => void
  onCancel: () => void
}

export function ShipmentForm({ initialDetails, submitLabel, onSubmit, onCancel }: ShipmentFormProps) {
  const [form] = Form.useForm<ShipmentFormValues>()
  const initialValues = initialDetails ? toFormValues(initialDetails) : NEW_SHIPMENT
  const isReceived = Form.useWatch('status', form) === 'Received'

  return (
    <Form
      form={form}
      name="shipment"
      layout="vertical"
      initialValues={initialValues}
      onFinish={(values) => onSubmit(toShipmentDetails(values))}
      scrollToFirstError={{ focus: true }}
    >
      <Form.Item name="supplierId" label="Supplier" rules={[{ required: true, message: 'Choose a supplier.' }]}>
        <Select options={SUPPLIER_OPTIONS} placeholder="Choose a supplier" />
      </Form.Item>
      <Form.Item name="productId" label="Product" rules={[{ required: true, message: 'Choose a product.' }]}>
        <Select options={PRODUCT_OPTIONS} placeholder="Choose a product" />
      </Form.Item>
      <Form.Item
        name="quantity"
        label="Quantity"
        rules={[
          { required: true, type: 'integer', min: MIN_QUANTITY, message: 'Enter a whole number of 1 or more.' },
        ]}
      >
        <InputNumber inputMode="numeric" style={FULL_WIDTH} />
      </Form.Item>
      <DateField name="expectedDate" label="Expected date" message="Choose the expected date." />
      <Form.Item name="status" label="Status" rules={[{ required: true, message: 'Choose a status.' }]}>
        <Select options={STATUS_OPTIONS} />
      </Form.Item>
      {isReceived && (
        <DateField name="receivedDate" label="Received date" message="Choose the received date." maxDate={dayjs()} />
      )}
      <Flex gap="small" justify="end">
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="primary" htmlType="submit">
          {submitLabel}
        </Button>
      </Flex>
    </Form>
  )
}
