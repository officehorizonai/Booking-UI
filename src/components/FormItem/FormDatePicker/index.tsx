import React from "react"
import { DatePicker, Form } from "antd"
import { dateFormat } from "@lib/appconst"
import dayjs from "dayjs"
interface FormDatePickerProps {
  label?: string
  name: any | any[]
  rule?
  disabled?: boolean
  onChange?: any
  onSelect?: any
  placeholder?: string
  dateTimeFormat?: string
  disabledDate?: any
  className?: any
  picker?: "date" | "week" | "month" | "quarter" | "year"
  showTime?: boolean
}

const FormDatePicker: React.FC<FormDatePickerProps> = ({
  label,
  name,
  rule,
  disabled,
  onChange,
  onSelect,
  placeholder,
  dateTimeFormat = dateFormat,
  disabledDate,
  className,
  picker = "date",
  showTime = false,
}) => {
  return (
    <Form.Item
      label={label}
      name={name}
      rules={rule}
      className={`${className}`}
      getValueProps={(value) => ({
        value: value ? dayjs(value) : null,
      })}
    >
      <DatePicker
        className={`w-100`}
        format={dateTimeFormat}
        placeholder={placeholder ?? label}
        disabled={disabled}
        picker={picker}
        disabledDate={disabledDate}
        onChange={onChange}
        showTime={showTime}
      />
    </Form.Item>
  )
}

export default FormDatePicker
