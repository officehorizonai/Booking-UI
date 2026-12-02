import React from "react"
import { Form, Switch } from "antd"
interface FormInputProps {
  label: string
  labelSwitch?: string
  name: any | any[]
  rule?
  disabled?: boolean
  onChange?: (value) => void
}

const FormSwitchAddLabel: React.FC<FormInputProps> = ({
  label,
  name,
  rule,
  disabled = false,
  onChange,
  labelSwitch,
  ...props
}) => {
  return (
    <Form.Item label={label} {...props}>
      <Form.Item rules={rule} name={name} valuePropName="checked" noStyle>
        <Switch disabled={disabled} onChange={onChange} />
      </Form.Item>
      <span className="lable-form-custom" style={{ marginLeft: 8 }}>
        {labelSwitch}
      </span>
    </Form.Item>
  )
}

export default FormSwitchAddLabel
