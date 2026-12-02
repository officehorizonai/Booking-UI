import React from "react"
import { Form, Input } from "antd"
import { L } from "@lib/abpUtility"

const { TextArea } = Input

interface FormTextAreaProps {
  label: string
  name: any
  rule?: any
  rows?: number
  maxRows?: number
  disabled?: boolean
  placeholder?: any
}

const FormTextArea: React.FC<FormTextAreaProps> = ({
  label,
  name,
  rule,
  rows = 2,
  maxRows = 6,
  disabled,
  placeholder,
  ...props
}) => {
  return (
    <Form.Item label={L(label)} name={name} rules={rule} {...props}>
      <TextArea
        disabled={disabled}
        placeholder={placeholder}
        autoSize={{ minRows: rows, maxRows: maxRows }}
      />
    </Form.Item>
  )
}

export default FormTextArea
