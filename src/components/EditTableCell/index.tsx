import React, { useContext, useEffect, useRef, useState } from "react"
import { Form, Input, InputNumber, Select, DatePicker } from "antd"

const { Option } = Select

const EditableCell = ({
  title,
  editable,
  children,
  dataIndex,
  record,
  inputType,
  options,
  handleSave,
  width = 80,
  ...restProps
}) => {
  const form = useContext<any>(EditableContext)
  const inputRef = useRef<any>(null)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    if (editing) inputRef.current?.focus()
  }, [editing])

  const toggleEdit = () => {
    setEditing(!editing)
    form.setFieldsValue({ [dataIndex]: record[dataIndex] })
  }

  const save = async (e?) => {
    try {
      const values = await form.validateFields()
      toggleEdit()
      handleSave({ ...record, ...values })
    } catch (err) {
      console.log("Save error:", err)
    }
  }

  let inputNode
  switch (inputType) {
    case "number":
      inputNode = (
        <InputNumber
          className="w-100"
          formatter={(value) => inputNumberFormatter(value)}
          ref={inputRef}
          onPressEnter={save}
          onBlur={save}
        />
      )
      break
    case "select":
      inputNode = (
        <Select
          ref={inputRef}
          onChange={(val) => save({ target: { value: val } })}
          onBlur={save}
        >
          {options.map((opt) => (
            <Option key={opt.id} value={opt.id}>
              {opt.name || opt.label}
            </Option>
          ))}
        </Select>
      )
      break
    case "date":
      inputNode = (
        <DatePicker
          ref={inputRef}
          onOpenChange={(open) => !open && save()}
          onChange={(date, dateString) =>
            save({ target: { value: dateString } })
          }
        />
      )
      break
    default:
      inputNode = (
        <Input.TextArea
          autoSize
          ref={inputRef}
          onPressEnter={save}
          onBlur={save}
        />
      )
  }
  return (
    <td {...restProps} style={{ maxWidth: width }}>
      {editable ? (
        editing ? (
          <Form.Item style={{ margin: 0 }} name={dataIndex}>
            {inputNode}
          </Form.Item>
        ) : (
          <div className={`editable-cell-value-wrap`} onClick={toggleEdit}>
            {(() => {
              switch (inputType) {
                case "select":
                  return (
                    options.find((opt) => opt.id === record[dataIndex])?.name ||
                    options.find((opt) => opt.id === record[dataIndex])
                      ?.label ||
                    record[dataIndex]
                  )
                case "number":
                  return record[dataIndex]
                    ? inputNumberFormatter(record[dataIndex])
                    : children
                default:
                  return children
              }
            })()}
          </div>
        )
      ) : (
        children
      )}
    </td>
  )
}

export default EditableCell

import type { FormInstance } from "antd"
import { inputNumberFormatter } from "@lib/helper"

export const EditableContext = React.createContext<FormInstance<any> | null>(
  null
)

export const EditableRow = ({ index, ...props }) => {
  const [form] = Form.useForm()
  return (
    <Form form={form} component={false}>
      <EditableContext.Provider value={form}>
        <tr {...props} />
      </EditableContext.Provider>
    </Form>
  )
}
