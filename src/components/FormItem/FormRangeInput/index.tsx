import React from "react"
import { Col, Form, InputNumber, Row } from "antd"
import { L } from "@lib/abpUtility"
import CurrencyInput from "@components/Inputs/CurrencyInput"
import { inputNumberFormatter } from "@lib/helper"

interface FormInputProps {
  label: string
  name: string | string[]
  seccondName: string | string[]
  rule?
  disabled?: boolean
  isCurrency?: boolean
}

const FormRangeInput: React.FC<FormInputProps> = ({
  label,
  name,
  rule,
  disabled,
  seccondName,
  isCurrency,
}) => {
  return (
    <Form.Item label={L(label)} style={{ overflow: "unset" }}>
      <Row gutter={[8, 8]} justify="end">
        <Col span={12}>
          <Form.Item name={name} noStyle rules={rule}>
            {isCurrency ? (
              <CurrencyInput disabled={disabled} min={0} />
            ) : (
              <InputNumber
                placeholder={L("From")}
                disabled={disabled}
                maxLength={9}
                formatter={(value) => inputNumberFormatter(value)}
                min={0}
                className="w-100"
              />
            )}
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name={seccondName} noStyle rules={rule}>
            {isCurrency ? (
              <CurrencyInput disabled={disabled} min={0} />
            ) : (
              <InputNumber
                placeholder={L("To")}
                disabled={disabled}
                min={0}
                formatter={(value) => inputNumberFormatter(value)}
                className="w-100"
                maxLength={9}
              />
            )}
          </Form.Item>
        </Col>
      </Row>
    </Form.Item>
  )
}

export default FormRangeInput
