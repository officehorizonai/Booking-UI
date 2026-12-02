import React from "react"
import { AutoComplete, Form } from "antd"
import { L } from "@lib/abpUtility"
import { OptionModel } from "@models/global"

interface IProps {
  label?: string
  name: string | (string | number)[]
  rule?
  options: OptionModel[]
  disabled?: boolean
  onChange?: (value: any, options: any | Array<any>) => void
  onSelect?: (value: any, options: any | Array<any>) => void
  onSearch?: (value) => void
  formItemClass?: string
  placeholder?: string
  defaultValue?: any
}

const FormAutoComplete: React.FC<IProps> = ({
  label,
  name,
  rule,
  options,
  disabled = false,
  onChange,
  onSearch,
  onSelect,
  formItemClass,
  placeholder,
  defaultValue,
  ...props
}) => {
  return (
    <Form.Item
      label={label ? L(label) : undefined}
      name={name}
      rules={rule}
      className={formItemClass}
      initialValue={defaultValue}
      {...props}
    >
      <AutoComplete
        onSearch={onSearch}
        onChange={onChange}
        onSelect={onSelect}
        className="w-100"
        placeholder={placeholder}
        options={renderOptions(options)}
        optionRender={(option) => {
          return option.data.option
        }}
      />
    </Form.Item>
  )
}

export default FormAutoComplete

const renderOptions = (options) => {
  return options.map((item) => {
    return {
      ...item,
      key: item.value || item.id,
      value: item.value || item.id,
      label: item.label || item.name,
      option: item.option,
    }
  })
}
