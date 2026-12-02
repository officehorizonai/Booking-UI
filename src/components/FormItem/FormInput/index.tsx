import React from "react"
import { Form, Input } from "antd"
import rules from "@utils/validation"
const validate = rules
interface FormInputProps {
  label?: any
  name: any | any[]
  rules?: any
  disabled?: boolean
  onChange?: any
  placeholder?: any
  onBlur?: any
  prefix?: any
  type?: string
  autoComplete?: string
}

const FormInput: React.FC<FormInputProps> = ({
  label,
  name,
  rules = [...validate.normalText],
  disabled,
  onChange,
  placeholder,
  onBlur,
  prefix,
  type = "text",
  autoComplete = "off",
  ...props
}) => {
  return (
    <Form.Item label={label} name={name} rules={rules} {...props}>
      <Input
        prefix={prefix}
        disabled={disabled}
        onChange={onChange}
        onBlur={onBlur}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder ?? label}
      />
    </Form.Item>
  )
}

export default FormInput
