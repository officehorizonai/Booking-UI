import React, { useEffect, useState } from "react"

import { InputNumber, Select } from "antd"
import { usePrevious } from "@lib/appconst"
import isEqual from "lodash/isEqual"
import { inputNumberFormatter, inputNumberParse } from "@lib/helper"
import debounce from "lodash/debounce"

// Props interface for the NumberInputWithTimeType component
interface NumberInputProps {
  value?: any
  onChange?: (value: any) => void
  onBlur?: (value: any) => void
  suffix?: React.ReactNode
  max?: number
  min?: number
  locale?: string
  disabled?: boolean
  placeholder?: string
  options: any[]

  variant?: "outlined" | "borderless" | "filled" | "underlined"
}

const NumberInputWithType: React.FC<NumberInputProps> = ({
  value,
  onChange,
  onBlur,
  locale = "vi",
  disabled,
  min,
  max,
  placeholder,
  options = [],
  variant,
}) => {
  // Store the previous value for comparison
  const previousValue = usePrevious(value)
  // Local state for the input value
  const [numberValue, setNumberValue] = useState<any>(value?.number)
  const [selectedType, setSelectedType] = useState<any>(value?.type)

  // Sync local state with prop value if it changes externally
  useEffect(() => {
    if (options[0] && !selectedType) {
      setSelectedType(options[0]?.id)
    }
  }, [options])
  useEffect(() => {
    if (!isEqual(previousValue, value)) {
      setNumberValue(value?.number)
      setSelectedType(value?.type)
    }
  }, [value, previousValue])

  // Notify parent of value change
  const triggerChange = () => {
    if (onChange) {
      onChange({ number: numberValue, type: selectedType })
    }
  }

  // Debounced handler for input changes
  const onTextChange = debounce((val: number | null) => {
    setNumberValue(val ?? undefined)
  }, 100)

  // Handle blur event: trigger change and call onBlur if provided
  const handleBlur = () => {
    triggerChange()
    if (onBlur) {
      onBlur({ number: numberValue, type: selectedType })
    }
  }
  // Handle select change
  const handleSelectChange = (val: string | number) => {
    setSelectedType(val)
    if (onChange) {
      onChange({ number: numberValue, type: val })
    }
  }
  // Generate select options from enum
  const selectAfter = (
    <Select
      style={{ minWidth: 100 }}
      value={selectedType}
      onChange={handleSelectChange}
    >
      {options.map((i) => (
        <Select.Option key={i.id} value={i.id}>
          {i.label}
        </Select.Option>
      ))}
    </Select>
  )

  return (
    <InputNumber
      className="full-width"
      value={numberValue}
      onChange={onTextChange}
      formatter={(val) => inputNumberFormatter(val, locale)}
      parser={(val) => inputNumberParse(val, locale)}
      onBlur={handleBlur}
      disabled={disabled}
      min={min}
      max={max}
      variant={variant}
      placeholder={placeholder || ""}
      addonAfter={selectAfter}
      // size={small ? 'small' : 'large'}
    />
  )
}

export default NumberInputWithType
