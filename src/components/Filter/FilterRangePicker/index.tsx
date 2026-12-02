import React from "react"
import { DatePicker } from "antd"

import "./underline.less"
import { dateFormat, rangePickerPlaceholder } from "@lib/appconst"
interface FormSelectProps {
  disabled?: boolean
  onChange?: (value: any, options: any | Array<any>) => void
  allowClear?: boolean
  format?: any
  value?: any
  disabledDate?: any

  picker?: any
}
const FilterRangePicker: React.FC<FormSelectProps> = ({
  disabled = false,
  onChange,
  allowClear = true,
  format = dateFormat,
  value = [],
  picker = "date",
  disabledDate,
}) => {
  return (
    <div className="filter-input">
      <DatePicker.RangePicker
        format={format}
        onChange={onChange}
        allowClear={allowClear}
        picker={picker}
        value={value}
        // onChange={(value) => this.handleSearch('dateFromTo', value)}
        disabledDate={disabledDate}
        placeholder={rangePickerPlaceholder()}
        disabled={disabled}
        className="w-100 underline-picker"
      />
    </div>
  )
}

export default FilterRangePicker
