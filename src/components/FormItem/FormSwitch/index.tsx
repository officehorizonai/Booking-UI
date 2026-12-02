import React from "react"
import { Col, Form, Row, Switch } from "antd"
import AppConsts from "@lib/appconst"
interface FormInputProps {
  label: string
  name: any | any[]
  rule?
  disabled?: boolean
  onChange?: (value) => void
  allowMargin?: boolean
}
const { formHorizontalLayout } = AppConsts

const FormSwitch: React.FC<FormInputProps> = ({
  label,
  name,
  rule,
  disabled = false,
  allowMargin = true,
  onChange,
}) => {
  return (
    <Row gutter={[0, 0]}>
      {allowMargin && <Col {...formHorizontalLayout.labelCol} />}
      <Col {...formHorizontalLayout.wrapperCol}>
        <div className="flex center-items gap-2">
          <Form.Item name={name} rules={rule} valuePropName="checked">
            <Switch
              disabled={disabled}
              onChange={(checked) => onChange && onChange(checked)}
            />
          </Form.Item>
          <span className="lable-form-custom"> {label}</span>
        </div>
      </Col>
    </Row>
  )
}

export default FormSwitch
