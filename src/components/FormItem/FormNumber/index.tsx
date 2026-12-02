import React from "react"
import { Form } from "antd"
import NumberInput from "@components/Inputs/NumberInput"
import rules from "@utils/validation"

interface FormNumberProps {
  label?: any
  name: any | any[]
  rule?
  suffix?: string
  min?: number
  max?: number
  disabled?: boolean
  tooltip?: string
  placeholder?: string
  variant?: "outlined" | "borderless" | "filled" | "underlined"
}

const FormNumber: React.FC<FormNumberProps> = ({
  label,
  name,
  rule = rules.maxNumber,
  suffix,
  min,
  tooltip,
  disabled,
  placeholder,
  max = 9999999999999, // 13 digits max
  variant = "outlined",
  ...props
}) => {
  return (
    <Form.Item
      label={label ? label : undefined}
      name={name}
      rules={rule}
      {...props}
    >
      <NumberInput
        disabled={disabled}
        suffix={suffix}
        min={min}
        variant={variant}
        max={max}
        placeholder={
          placeholder ? placeholder : typeof label === "string" ? label : ""
        }
      />
    </Form.Item>
  )
}

export default FormNumber
