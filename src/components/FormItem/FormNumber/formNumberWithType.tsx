import React from "react"
import { Form } from "antd"
import NumberInputWithType from "@components/Inputs/NumberInput/numberInputWithType"
import { CartConfirmTimeTypeEnum, getOptionsFromEnum } from "@lib/enum"

interface IProps {
  label?: any
  name: [any, any]
  rule?
  disabled?: boolean
  placeholder?: string
}

const FormNumberWithType: React.FC<IProps> = ({
  label,
  name,
  rule,
  disabled,
  placeholder,
  ...props
}) => {
  return (
    <Form.Item shouldUpdate className="mb-0" {...props}>
      {({ setFieldsValue, getFieldValue }) => (
        <>
          <Form.Item
            label={label}
            required={rule && rule.some((r) => r.required)}
          >
            <NumberInputWithType
              value={{
                number: getFieldValue(name[0]),
                type: getFieldValue(name[1]),
              }}
              onChange={({ number, type }) => {
                setFieldsValue({
                  [name[0]]: number,
                  [name[1]]: type,
                })
              }}
              options={getOptionsFromEnum(CartConfirmTimeTypeEnum)}
            />
          </Form.Item>
          <div style={{ marginTop: -10 }}>
            <Form.Item name={name[0]} rules={rule} noStyle>
              <input type="hidden" />
            </Form.Item>
            <Form.Item name={name[1]} noStyle>
              <input type="hidden" />
            </Form.Item>{" "}
          </div>
        </>
      )}
    </Form.Item>
  )
}

export default FormNumberWithType
