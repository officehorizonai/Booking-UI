import React from "react"
import { Table, Avatar } from "antd"
import { UserOutlined } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import { renderDateTime } from "@lib/helper"
import "./BudgetHistoryTab.less"

type Props = {
  isHistoryLoading: boolean
  historyData: any[]
  totalCount?: number
  currentPage?: number
  pageSize?: number
  onPageChange: (page: number, pageSize: number) => void
}

const baseChangeColumns = [
  {
    title: L("PROMOTIONS_HISTORY_PROPERTY"),
    dataIndex: "field",
    key: "field",
    width: "27%",
    render: (field: any) => <strong>{field}</strong>,
  },
  {
    title: L("PROMOTIONS_HISTORY_OLD_VALUE"),
    dataIndex: "oldValue",
    key: "oldValue",
    width: "27%",
    render: (val: any, item: any) => formatValue(val, item.field),
  },
  {
    title: L("PROMOTIONS_HISTORY_NEW_VALUE"),
    dataIndex: "newValue",
    key: "newValue",
    width: "27%",
    render: (val: any, item: any) => formatValue(val, item.field),
  },
]

// Dedicated "Nhóm" column, only added when the changes carry a groupLabel.
// Consecutive rows sharing the same group are merged into a single cell via rowSpan.
const groupColumn = {
  title: L("PROMOTIONS_HISTORY_GROUP"),
  dataIndex: "groupLabel",
  key: "groupLabel",
  width: "20%",
  render: (label: any) => <strong>{label}</strong>,
  onCell: (item: any) => ({ rowSpan: item.__groupRowSpan ?? 1 }),
}

/**
 * Builds the flat row list rendered by the changes table, and computes the
 * rowSpan needed for the dedicated group column (0 hides the cell for rows
 * that continue a group already rendered by the previous row).
 */
const buildChangeRows = (recordId: any, displayChanges: any[]) => {
  const rows = displayChanges.map((c: any, index: number) => ({
    ...c,
    __key: `${recordId}-item-${index}`,
  }))

  let groupStartIndex = -1
  rows.forEach((row, index) => {
    // Start a new group on the very first row, or whenever the label changes.
    // (groupLabel may be undefined for every row if the BE omits the field entirely.)
    const isNewGroup = index === 0 || row.groupLabel !== rows[index - 1].groupLabel
    if (isNewGroup) {
      groupStartIndex = index
      row.__groupRowSpan = 1
      // Marks the first row of a new group so it gets a stronger separating border.
      row.__isGroupStart = index > 0
    } else {
      row.__groupRowSpan = 0
      rows[groupStartIndex].__groupRowSpan += 1
    }
  })

  return rows
}

const BudgetHistoryTab: React.FC<Props> = ({
  isHistoryLoading,
  historyData,
  totalCount,
  currentPage,
  pageSize,
  onPageChange,
}) => {
  return (
    <Table
      loading={isHistoryLoading}
      dataSource={historyData}
      rowKey="id"
      size="middle"
      rowClassName={() => "history-outer-row"}

      pagination={
        {
          disabled: false,
          current: currentPage,
          pageSize: pageSize,
          total: totalCount,
          showSizeChanger: true,
          pageSizeOptions: ["10", "20", "50"],
          showTotal: (total) => `${total} items`,
          onChange: onPageChange,
        }

      }
      columns={[
        {
          title: L("PROMOTIONS_HISTORY_CHANGE_TIME"),
          dataIndex: "changedAt",
          key: "changedAt",
          width: 250,
          render: renderDateTime,
        },
        {
          title: L("PROMOTIONS_HISTORY_UPDATED_BY"),
          dataIndex: "changedBy",
          key: "changedBy",
          render: (user: any) => (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Avatar
                icon={<UserOutlined />}
                style={{ backgroundColor: "#fde3cf", color: "#f56a00" }}
              />
              <span>{user || L("PROMOTIONS_HISTORY_SYSTEM")}</span>
            </div>
          ),
        },
        {
          title: L("PROMOTIONS_HISTORY_CHANGED"),
          dataIndex: "changes",
          key: "changes",
          align: "right" as const,
          width: 150,
          render: (changes: any[], record: any) => {
            const systemFields = ["LastModificationTime", "LastModifierUserId", "CreationTime", "CreatorUserId", "IsDeleted"]
            const displayChanges = (changes || []).filter((c: any) => !systemFields.includes(c.field))
            return (
              <span
                style={{
                  display: "inline-block",
                  border: "1px solid #91d5ff",
                  backgroundColor: "#e6f7ff",
                  color: "#1890ff",
                  padding: "2px 10px",
                  borderRadius: "4px",
                  fontWeight: 600,
                  minWidth: 32,
                  textAlign: "center",
                }}
              >
                {displayChanges.length}
              </span>
            )
          },
        },
      ]}
      expandable={{
        expandedRowRender: (record: any) => {
          const systemFields = ["LastModificationTime", "LastModifierUserId", "CreationTime", "CreatorUserId", "IsDeleted"]
          const displayChanges = (record.changes || []).filter((c: any) => !systemFields.includes(c.field))
          const rows = buildChangeRows(record.id, displayChanges)
          const hasGroupLabel = displayChanges.some((c: any) => !!c.groupLabel)

          return (
            <Table
              dataSource={rows}
              rowKey="__key"
              pagination={false}
              size="small"
              bordered
              rowClassName={(item: any) => (item.__isGroupStart ? "history-group-start-row" : "")}
              columns={hasGroupLabel ? [groupColumn, ...baseChangeColumns] : baseChangeColumns}
            />
          )
        },
        defaultExpandAllRows: false,
      }}
    />
  )
}

// Helper functions for Change History translations and formatting


const formatValue = (val: any, field: string) => {
  if (val === null || val === undefined || val === "") return ""

  const cleanVal = String(val)
  if (cleanVal === "true") return L("PROMOTIONS_HISTORY_YES")
  if (cleanVal === "false") return L("PROMOTIONS_HISTORY_NO")

  if (field === "Tổng ngân sách" && !isNaN(Number(cleanVal)) && !cleanVal.includes(".")) {
    return `${Number(cleanVal).toLocaleString("vi-VN")} VNĐ`
  }

  return cleanVal
}

export default BudgetHistoryTab
