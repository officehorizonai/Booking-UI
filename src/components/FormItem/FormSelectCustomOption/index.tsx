import React from "react"
import { Form, Select } from "antd"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { SelectProps, SelectValue } from "antd/lib/select"

const { formHorizontalLayout } = AppConsts
interface FormSelectProps {
  label?: string
  name: string | (string | number)[]
  rule?
  options: any[]
  selectProps?: SelectProps<SelectValue>
  disabled?: boolean
  onChange?: (value: any, options: any | Array<any>) => void
  onSearch?: (value: any) => void
  formItemClass?: string
  placeholder?: string
  defaultValue?: any
}

const FormSelectCustomOption: React.FC<FormSelectProps> = ({
  label,
  name,
  rule,
  options,
  selectProps,
  disabled = false,
  onChange,
  onSearch,
  formItemClass,
  placeholder,
  defaultValue,
}) => {
  return (
    <Form.Item
      label={label ? L(label) : undefined}
      name={name}
      rules={rule}
      className={formItemClass}
      {...formHorizontalLayout}
      initialValue={defaultValue}
    >
      <Select
        showSearch
        defaultValue={defaultValue}
        allowClear
        filterOption={false}
        className="w-100"
        onChange={onChange}
        onSearch={onSearch}
        disabled={disabled}
        placeholder={placeholder}
        {...selectProps}
        options={renderOptions(options)}
        optionRender={(option) => {
          return option.data.option
        }}
      />
    </Form.Item>
  )
}

export default FormSelectCustomOption

function renderOptions(options) {
  return (options || []).map((option, index) => ({
    value: option.value || option.id,
    label: option.label,
    option: option.option,
  }))
}
