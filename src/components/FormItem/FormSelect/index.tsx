import React from "react"
import { Form, Select } from "antd"
import { SelectProps, SelectValue } from "antd/lib/select"
import { filterOptions, renderOptions } from "@lib/helper"
import { OptionModel } from "@models/global"

interface FormSelectProps {
  label?: any
  name: string | (string | number)[]
  rule?
  options: OptionModel[]
  selectProps?: SelectProps<SelectValue>
  disabled?: boolean
  onChange?: (value: any, options: any | Array<any>) => void
  onSearch?: (value) => void
  optionModal?: (item: any, index: any) => void
  formItemClass?: string
  placeholder?: string
  onBlur?: any
  defaultValue?: any
  showSearch?: boolean
}

const FormSelect: React.FC<FormSelectProps> = ({
  label,
  name,
  rule,
  options,
  selectProps,
  disabled = false,
  onChange,
  onSearch,
  optionModal,
  formItemClass,
  placeholder,
  defaultValue,
  onBlur,
  showSearch = true,
  ...props
}) => {
  return (
    <Form.Item
      label={
        typeof label === "string" ? label : label ? <>{label}</> : undefined
      }
      name={name}
      rules={rule}
      className={formItemClass}
      initialValue={defaultValue}
      {...props}
    >
      <Select
        onBlur={onBlur}
        // getPopupContainer={(trigger) => trigger.parentNode}
        showSearch={showSearch}
        defaultValue={defaultValue}
        allowClear
        filterOption={filterOptions}
        onSearch={onSearch}
        className="w-100"
        onChange={onChange}
        disabled={disabled}
        placeholder={
          placeholder ? placeholder : typeof label === "string" ? label : ""
        }
        {...selectProps}
      >
        {optionModal
          ? (options || []).map((item, index) => optionModal(item, index))
          : renderOptions(options)}
      </Select>
    </Form.Item>
  )
}

export default FormSelect
