import React from "react"
import { DatePicker, Form } from "antd"
import { L } from "@lib/abpUtility"
import { dateFormat, rangePickerPlaceholder } from "@lib/appconst"

interface FormDatePickerProps {
  label: string
  name: string | string[]
  rule?
  disabled?: [boolean, boolean]
  placeholder?: [string, string] | undefined
  dateTimeFormat?: string
  dateTimeProps?: any
}

const FormDateRangePicker: React.FC<FormDatePickerProps> = ({
  label,
  name,
  rule,
  disabled,
  dateTimeFormat = dateFormat,
  dateTimeProps,
  ...props
}) => {
  return (
    <Form.Item label={L(label)} name={name} rules={rule} {...props}>
      <DatePicker.RangePicker
        className="full-width"
        format={dateTimeFormat}
        disabled={disabled}
        {...dateTimeProps}
        size="middle"
        placeholder={rangePickerPlaceholder}
      />
    </Form.Item>
  )
}

export default FormDateRangePicker
