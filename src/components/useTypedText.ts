import { Form, type DatePicker, type FormRule, type GetRef } from 'antd'
import type { Dayjs } from 'dayjs'
import { useRef, type KeyboardEvent, type RefObject } from 'react'

type PickerElement = GetRef<typeof DatePicker>

interface TypedTextOptions {
  name: string
  /** How the picker shows its value. */
  format: string
  /** Shown when the typed text is not in that format. */
  message: string
}

interface TypedText {
  /** Put this first and set validateFirst on the form item, so it is the only message. */
  rule: FormRule
  pickerProps: {
    ref: RefObject<PickerElement | null>
    preserveInvalidOnBlur: true
    onKeyDown: (event: KeyboardEvent) => void
    onBlur: () => void
  }
}

/** A picked value reaches the form just before the field shows it. */
const waitForRender = () => new Promise((resolve) => setTimeout(resolve))

/** Enter confirms a typed date or time. Without this, the browser would submit the form as well. */
function keepEnterInField(event: KeyboardEvent): void {
  if (event.key === 'Enter') event.preventDefault()
}

/**
 * Ant Design's pickers never tell the form about text they cannot read, so the form would
 * quietly save the previous value. This keeps the text on screen and turns it into an error.
 */
export function useTypedText({ name, format, message }: TypedTextOptions): TypedText {
  const form = Form.useFormInstance()
  const picker = useRef<PickerElement>(null)

  const isShown = (value?: Dayjs) => {
    const text = picker.current?.nativeElement.querySelector('input')?.value ?? ''
    return text === (value?.format(format) ?? '')
  }

  const rule: FormRule = {
    validator: async (_, value?: Dayjs) => {
      await waitForRender()
      if (!isShown(value)) throw new Error(message)
    },
  }

  // Changing only the text does not check the field again, so leaving the field does.
  const handleBlur = async () => {
    await waitForRender()
    const isGone = picker.current === null
    if (isGone || (isShown(form.getFieldValue(name)) && form.getFieldError(name).length === 0)) return
    // A failed check rejects, and the form item already shows why.
    await form.validateFields([name]).catch(() => undefined)
  }

  return {
    rule,
    pickerProps: { ref: picker, preserveInvalidOnBlur: true, onKeyDown: keepEnterInField, onBlur: handleBlur },
  }
}
