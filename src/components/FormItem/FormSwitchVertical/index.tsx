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
  loadding?: boolean
}
const { formHorizontalLayout } = AppConsts

const FormSwitchVertical: React.FC<FormInputProps> = ({
  label,
  name,
  rule,
  disabled = false,
  allowMargin = true,
  onChange,
  loadding = false,
}) => {
  return (
    <Row gutter={[0, 0]}>
      {allowMargin && <Col {...formHorizontalLayout.labelCol} />}
      <Col {...formHorizontalLayout.wrapperCol}>
        <div className="flex center-items gap-2">
          <Form.Item
            label={label}
            name={name}
            rules={rule}
            valuePropName="checked"
            className="d-flex flex-column-reverse "
          >
            <Switch
              loading={loadding}
              disabled={disabled}
              onChange={(checked) => onChange && onChange(checked)}
            />
          </Form.Item>
        </div>
      </Col>
    </Row>
  )
}

export default FormSwitchVertical
