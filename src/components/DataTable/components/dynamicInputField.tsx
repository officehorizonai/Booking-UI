import React, { useEffect, useState } from "react"
import { L } from "@lib/abpUtility"
import { ColumnDataTypeEnum } from "@lib/enum"
import withRouter from "@components/Layout/Router/withRouter"
import filterService from "@services/filter/filterService"
import FormSelect from "@components/FormItem/FormSelect"
import FormNumber from "@components/FormItem/FormNumber"
import FormDatePicker from "@components/FormItem/FormDatePicker"
import FormInput from "@components/FormItem/FormInput"
import rules from "@utils/validation"

interface DynamicInputFieldProps {
  label: string
  name: any
  placeholder?: string
  dataTypeId?: ColumnDataTypeEnum // New prop

  columnId?: any
  disabled?: boolean
}

const DynamicInputField: React.FC<DynamicInputFieldProps> = ({
  name,
  placeholder,
  dataTypeId, // New prop
  columnId,
}) => {
  const [options, setOptions] = useState<any[]>([])

  useEffect(() => {
    if (
      dataTypeId === ColumnDataTypeEnum.DROPDOWN ||
      dataTypeId === ColumnDataTypeEnum.LOOKUP
    ) {
      getListOptions()
    }
  }, [columnId])

  const getListOptions = async (value?) => {
    const options = await filterService.getListCategoriesByColumnId({
      id: columnId,
      value,
    })

    setOptions(
      options.map((item) => {
        return { value: item.id?.toString(), label: item.name }
      })
    )
  }

  return (
    <>
      {(() => {
        switch (dataTypeId) {
          case ColumnDataTypeEnum.NUMBER:
            return (
              <FormNumber
                rule={[...rules.required]}
                placeholder={placeholder}
                name={name}
                min={0}
              />
            )
          case ColumnDataTypeEnum.DATETIME:
            return (
              <FormDatePicker
                rule={[...rules.required]}
                placeholder={placeholder}
                name={name}
              />
            )
          case ColumnDataTypeEnum.BOOLEAN:
            return (
              <FormSelect
                placeholder={placeholder}
                name={name}
                rule={[...rules.required]}
                options={[
                  { value: true, label: L("TRUE") },
                  { value: false, label: L("FALSE") },
                ]}
              />
            )
          case ColumnDataTypeEnum.DROPDOWN:
          case ColumnDataTypeEnum.LOOKUP:
            return (
              <FormSelect
                placeholder={placeholder}
                rule={[...rules.required]}
                onSearch={(val) =>
                  dataTypeId === ColumnDataTypeEnum.LOOKUP &&
                  getListOptions(val)
                }
                name={name}
                options={options}
              />
            )
          default:
            return (
              <FormInput
                rules={[...rules.normalText, ...rules.required]}
                placeholder={placeholder}
                name={name}
              />
            )
        }
      })()}
    </>
  )
}

export default withRouter(DynamicInputField)
