import React, { useEffect, useState } from "react"
import { Table, Form, Button, Popconfirm } from "antd"
import { L } from "@lib/abpUtility"
import { v4 as uuid } from "uuid"

import AppConsts, { appStatusColors } from "@lib/appconst"
import {
  CheckCircleFilled,
  CloseCircleFilled,
  DeleteOutlined,
  EditFilled,
} from "@ant-design/icons"
import { EditableCell } from "@components/DataTable/EditableCell"
import dayjs from "dayjs"

const { align } = AppConsts

interface EditableTableProps {
  columns: any[]
  data: any[]
  saveData?: any
  saveRecord?: (val) => void
  disabled?: boolean
  notAddRow?: boolean
  createTitle?: string
  rowSelected?: ((val) => void) | undefined
  pagination?: any
  notActionCol?: boolean
}

const TableEditRow: React.FC<EditableTableProps> = ({
  columns,
  data: initialData,
  saveRecord = undefined,
  saveData,
  disabled = false,
  notAddRow = false,
  createTitle = "ADD_ONE_RECORD",
  rowSelected = undefined,
  pagination = false,
  notActionCol = false,
}) => {
  const [form] = Form.useForm()
  const [data, setData] = useState<any[]>(
    (initialData ?? []).map((item) => {
      return { ...item, key: item?.id?.toString() }
    })
  )
  const [backupData, setBackupData] = useState<any[]>([])
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([])

  const [editingKey, setEditingKey] = useState<string>("")

  const isEditing = (record: any) => record.key === editingKey
  useEffect(() => {
    setData(
      (initialData ?? [])?.map((item) => {
        return { ...item, key: item?.id?.toString() }
      })
    )
  }, [initialData])

  const edit = (record: Partial<any> & { key: React.Key }) => {
    const fieldsToConvert = columns?.filter((item) => item.inputType === "date")

    const convertedRecord = { ...record }

    fieldsToConvert.forEach((field) => {
      if (record[field.dataIndex]) {
        convertedRecord[field.dataIndex] = dayjs(record[field.dataIndex])
      }
    })
    form.setFieldsValue({ ...convertedRecord })

    setBackupData([...data])
    setEditingKey(record.key as string)
  }

  const addRow = async () => {
    setBackupData([...data])
    const newTable = [...data]
    const newRow = {
      key: uuid(),
    } as any
    form.resetFields()
    newTable.splice(newTable?.length, 0, newRow)
    setData(newTable)
    setEditingKey(newRow.key)
  }

  const deleteRow = async (index) => {
    const newData = [...data]
    newData.splice(index, 1)
    setData([...newData])
  }

  const save = async (record: any) => {
    try {
      const row = (await form.validateFields()) as any

      const newData = [...data]
      const index = newData.findIndex((item) => record.key === item.key)

      if (index > -1) {
        const item = newData[index]
        const newRow = saveRecord
          ? saveRecord({ ...item, ...row })
          : { ...item, ...row }

        newData.splice(index, 1, newRow)

        setData(newData)
        setEditingKey("")
      } else {
        const newRow = saveRecord ? saveRecord({ ...row }) : { ...row }
        newData.push(newRow)

        setData(newData)
        setEditingKey("")
      }
      saveData && saveData(newData)
    } catch (errInfo) {
      console.log("Validate Failed:", errInfo)
    }
  }
  const mergedColumns = columns.map((col) => {
    if (!col.editable) {
      return col
    }
    return {
      ...col,
      onCell: (record: any) => ({
        record,
        inputType: col.inputType ?? "text",
        options: col.options ?? [],
        dataIndex: col.dataIndex,
        title: null,
        editing: isEditing(record),
      }),
    }
  })
  const tableColumn = [
    ...mergedColumns,
    ...(notActionCol
      ? []
      : [
          {
            title: L("ACTION"),
            dataIndex: "action",
            key: "action",
            width: 150,
            fixed: "right",
            align: align.center,
            render: (_: any, record, index) => {
              return editingKey === record.key ? (
                <>
                  <Button
                    type="text"
                    icon={
                      <CheckCircleFilled
                        style={{ color: appStatusColors.success }}
                      />
                    }
                    onClick={() => save(record)}
                  />
                  <Popconfirm
                    title={L("ARE_YOU_SURE_YOU_WANT_CANCEL")}
                    onConfirm={() => {
                      setEditingKey("")
                      setData(backupData)
                    }}
                  >
                    <Button
                      type="text"
                      icon={
                        <CloseCircleFilled
                          style={{ color: appStatusColors.error }}
                        />
                      }
                    />
                  </Popconfirm>
                </>
              ) : (
                <>
                  <Button
                    type="link"
                    icon={<EditFilled />}
                    disabled={disabled || editingKey !== ""}
                    onClick={async () => {
                      edit(record)
                    }}
                  />
                  <Popconfirm
                    title={L("ARE_YOU_SURE_YOU_WANT_TO_DELETE")}
                    onConfirm={async () => {
                      deleteRow(index)
                    }}
                  >
                    <Button
                      type="link"
                      icon={<DeleteOutlined />}
                      disabled={disabled || editingKey !== ""}
                    />
                  </Popconfirm>
                </>
              )
            },
          },
        ]),
  ]
  const onSelectChange = (newSelectedRowKeys) => {
    setSelectedRowKeys(newSelectedRowKeys)
    const selectedRows = data?.filter((item) =>
      newSelectedRowKeys?.includes(item.id)
    )

    rowSelected && rowSelected(selectedRows)
  }
  const rowSelection = {
    onChange: onSelectChange,
    selectedRowKeys: selectedRowKeys,
    columnWidth: 20,
  }

  return (
    <Form form={form} component={false}>
      <Table
        components={{
          body: {
            cell: EditableCell,
          },
        }}
        dataSource={data}
        rowKey={"id"}
        columns={tableColumn}
        rowClassName="editable-row"
        scroll={{ x: "max-content", y: "60vh" }}
        rowSelection={rowSelected ? rowSelection : undefined}
        pagination={pagination}
        size="middle"
      />

      {!notAddRow && (
        <Button
          onClick={addRow}
          type="primary"
          disabled={disabled || editingKey !== ""}
          className="mt-2"
        >
          {L(createTitle)}
        </Button>
      )}
    </Form>
  )
}

export default TableEditRow
