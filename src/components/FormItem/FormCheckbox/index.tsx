import { L } from "@lib/abpUtility"
import { Checkbox, Form } from "antd"
import React from "react"
interface FormCheckboxProps {
  label?: string
  name: string | string[]
  rule?
  disabled?: boolean
  formProps?: any
}

const FormCheckbox: React.FC<FormCheckboxProps> = ({
  label = "",
  name,
  rule,
  disabled,
  formProps,
  ...rest
}) => {
  return (
    <Form.Item name={name} rules={rule} valuePropName="checked" {...formProps}>
      <Checkbox {...rest}>{L(label)} </Checkbox>
    </Form.Item>
  )
}

export default FormCheckbox
