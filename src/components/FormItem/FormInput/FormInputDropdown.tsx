import React, { useEffect, useState } from "react"
import { Form, Dropdown, Input } from "antd"
import { L } from "@lib/abpUtility"

interface IProps {
  label?: string
  name: string | (string | number)[]
  rule?
  options: any
  disabled?: boolean
  onChange?: (value: any) => void
  onSelect?: (value: any, option: any) => void
  onSearch?: (value: any) => void
  formItemClass?: string
  placeholder?: string
  defaultValue?: any
  visible?: boolean
}

const FormInputDropdown: React.FC<IProps> = ({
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
  const [open, setOpen] = useState(false)
  const [searchValue, setSearchValue] = useState<string>(defaultValue || "")

  useEffect(() => {
    if (!props.visible) {
      setSearchValue("")
    }
  }, [props.visible])

  const handleSearch = (value: string) => {
    setSearchValue(value)
    setOpen(!!value) // Mở dropdown nếu có nhập liệu
    onSearch?.(value)
  }

  const handleSelect = (value: any) => {
    setOpen(false) // Đóng dropdown sau khi chọn
    setSearchValue("") // Đóng dropdown sau khi chọn
    onSelect?.(
      value,
      options?.find((item) => item.value === value)
    )
  }

  return (
    <Form.Item
      label={label ? L(label) : undefined}
      name={name}
      rules={rule}
      className={formItemClass}
      {...props}
    >
      <Dropdown
        open={open}
        onOpenChange={setOpen}
        menu={{
          items: renderOptions(options, handleSelect),
        }}
        trigger={["click"]}
      >
        <Input
          placeholder={placeholder}
          disabled={disabled}
          value={searchValue}
          onChange={(e) => handleSearch(e.target.value)}
          onClick={() => setOpen(true)}
          // suffix={<SearchOutlined />}
        />
      </Dropdown>
    </Form.Item>
  )
}

export default FormInputDropdown

const renderOptions = (options: any, onSelect: (value: any) => void) => {
  return options.map((item) => ({
    key: item.value || item.id,
    label: item.label || item.name,
    onClick: () => onSelect(item.value || item.id),
  }))
}
