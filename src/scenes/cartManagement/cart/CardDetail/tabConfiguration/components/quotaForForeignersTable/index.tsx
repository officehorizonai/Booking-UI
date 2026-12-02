import React, { useEffect } from "react"

import withRouter from "@components/Layout/Router/withRouter"
import { Table } from "antd"
import EditableCell, { EditableRow } from "@components/EditTableCell"
import { L } from "@lib/abpUtility"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"

interface IProps {
  value?: any
  disabled?: boolean
  onChange?: (value) => void
}

const QuotaForForeignersTable: React.FC<IProps> = inject(
  Stores.MasterDataStore
)(
  observer(({ disabled, onChange, value, ...props }) => {
    useEffect(() => {}, [value])

    const handleSave = (row) => {
      const newData = [...(value || [])]
      // đệ quy để tìm kiếm và cập nhật dòng con trong mảng lồng nhau
      const updateNestedRow = (items: any[]): any[] => {
        return items.map((item) => {
          if (item.id === row.id) {
            return { ...item, ...row }
          }
          if (Array.isArray(item.data)) {
            return {
              ...item,
              data: updateNestedRow(item.data),
            }
          }
          return item
        })
      }

      const updated = updateNestedRow(newData)
      onChange && onChange(updated)
    }
    const {} = props
    const columns: any = [
      {
        title: L("CART_QUOTA_FOREIGNER_UNIT_TYPE"),
        dataIndex: "unitType",
        width: 60,
        ellipse: true,
        render: (unitType) => <>{unitType?.name}</>,
      },
      {
        title: L("CART_QUOTA_FOREIGNER_PROJECT"),
        dataIndex: "project",
        width: 150,
        render: (project) => <>{project?.projectName}</>,
      },
      {
        title: L("CART_QUOTA_FOREIGNER_TOTAL_USED"),
        dataIndex: "totalUsed",
        // align: align.right,
        width: 80,
        render: (totalUsed) => <>{totalUsed}</>,
      },
      {
        title: L("CART_QUOTA_FOREIGNER_TOTAL"),
        dataIndex: "total",
        inputType: "number",
        // align: align.right,

        width: 80,
        editable: disabled ? false : true,
      },
    ]

    const mergedColumns = columns.map((col) => {
      if (!col.editable) return col
      return {
        ...col,
        onCell: (record) =>
          !record.isAddNew
            ? {
                record,
                width: col.width,
                editable: true,
                dataIndex: col.dataIndex,
                title: col.title,
                inputType: col.inputType || "text",
                options: col.options,
                handleSave,
              }
            : {},
      }
    })

    return (
      <>
        <Table
          rowKey="id"
          columns={mergedColumns}
          className="table-edit-cell"
          dataSource={Array.isArray(value) ? value : []} // Use value directly
          rowClassName={(record: any) => `editable-row`}
          components={{
            body: {
              row: EditableRow,
              cell: EditableCell,
            },
          }}
          scroll={{ y: "50vh" }}
          pagination={false}
        />
      </>
    )
  })
)

export default withRouter(QuotaForForeignersTable)
