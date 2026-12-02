import DataTableBudget from "@components/DataTable/DataTableBudget"
import { L } from "@lib/abpUtility"
import { Table } from "antd"
import React from "react"

interface CategoryBalanceItem {
  allocationId?: string
  BudgetId?: string
  budgetId?: string
  BudgetType?: string
  budgetType?: string
  displayName?: string
  promotionAllocated?: number
  commissionAllocated?: number
  promotionPercentage?: number
  commissionPercentage?: number
}

interface CategorySplitProps {
  categories: CategoryBalanceItem[]
  isLoading?: boolean
}

const formatValue = (val: number | undefined) => {
  if (val === undefined || val === null) return "--"
  return val.toLocaleString("vi-VN")
}

const formatPercentage = (val: number | undefined) => {
  if (val === undefined || val === null) return "0,00%"
  return (
    val.toLocaleString("vi-VN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + "%"
  )
}

const CategorySplitCard: React.FC<CategorySplitProps> = ({
  categories = [],
  isLoading = false,
}) => {
  const columns = [
    {
      title: L("BUDGET_DASHBOARD_CAT_COL_FUND"),
      key: "fund",
      render: (_: any, record: CategoryBalanceItem) => {
        const code =
          record.budgetType || record.BudgetType || record.displayName || ""
        return (
          <span
            style={{
              display: "inline-block",
              padding: "4px 12px",
              borderRadius: "6px",
              backgroundColor: "#e6f7ff",
              color: "#1890ff",
              fontWeight: 600,
              fontSize: "12px",
              minWidth: "60px",
              textAlign: "center",
            }}
          >
            {code}
          </span>
        )
      },
    },
    {
      title: L("BUDGET_DASHBOARD_CAT_COL_PROMO_PCT"),
      dataIndex: "promotionPercentage",
      key: "promotionPercentage",
      align: "right" as const,
      render: (val: number) => (
        <span style={{ fontWeight: "bold", color: "#E26B10" }}>
          {formatPercentage(val)}
        </span>
      ),
    },
    {
      title: L("BUDGET_DASHBOARD_CAT_COL_PROMO_AMT"),
      dataIndex: "promotionAllocated",
      key: "promotionAllocated",
      align: "right" as const,
      render: (val: number) => (
        <span style={{ color: "#E26B10" }}>
          {formatValue(val)}
        </span>
      ),
    },
    {
      title: L("BUDGET_DASHBOARD_CAT_COL_COMM_PCT"),
      dataIndex: "commissionPercentage",
      key: "commissionPercentage",
      align: "right" as const,
      render: (val: number) => (
        <span style={{ fontWeight: "bold", color: "#16A34A" }}>
          {formatPercentage(val)}
        </span>
      ),
    },
    {
      title: L("BUDGET_DASHBOARD_CAT_COL_COMM_AMT"),
      dataIndex: "commissionAllocated",
      key: "commissionAllocated",
      align: "right" as const,
      render: (val: number) => (
        <span style={{ color: "#16A34A" }}>
          {formatValue(val)}
        </span>
      ),
    },
    {
      title: L("BUDGET_DASHBOARD_CAT_COL_TOTAL"),
      key: "totalAllocated",
      align: "right" as const,
      render: (_: any, record: CategoryBalanceItem) => {
        const total =
          (record.promotionAllocated ?? 0) + (record.commissionAllocated ?? 0)
        return (
          <span style={{ fontWeight: "bold", color: "#1a1a1a" }}>
            {formatValue(total)}
          </span>
        )
      },
    },
  ]

  return (



    <DataTableBudget
      style={{ marginBottom: 16, borderRadius: 16 }}
      title={
        <div >
          <span
            style={{
              fontSize: "16px",
              fontWeight: 700,
              margin: 0,
              color: "#1a1a1a",
            }}
          >
            {L("BUDGET_DASHBOARD_CATEGORY_SPLIT_TITLE")}
          </span>
          <div style={{ fontSize: "11px", color: "#888", marginTop: "2px" }}>
            {L("BUDGET_DASHBOARD_CAT_SUBTITLE")}
          </div>
        </div>
      }
    >
      <Table
        dataSource={categories}
        columns={columns}
        rowKey={(record: any) =>
          record.allocationId ||
          record.BudgetId ||
          record.budgetId ||
          record.budgetType
        }
        pagination={false}
        loading={isLoading}
        size="middle"
        scroll={{ x: "max-content" }}
        summary={(pageData) => {
          let totalPromo = 0
          let totalComm = 0
          let grandTotal = 0

          pageData.forEach((row) => {
            totalPromo += row.promotionAllocated ?? 0
            totalComm += row.commissionAllocated ?? 0
            grandTotal +=
              (row.promotionAllocated ?? 0) + (row.commissionAllocated ?? 0)
          })

          return (
            <Table.Summary fixed>
              <Table.Summary.Row
                style={{ background: "#fafafa", fontWeight: "bold" }}
              >
                <Table.Summary.Cell index={0}>
                  <div style={{ paddingLeft: "24px" }}>
                    <span style={{ fontWeight: "bold" }}>
                      {L("BUDGET_DASHBOARD_TOTAL")}
                    </span>
                  </div>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={1} />
                <Table.Summary.Cell index={2} align="right">
                  <span style={{ color: "#c2410c", fontWeight: "bold" }}>
                    {formatValue(totalPromo)}
                  </span>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={3} />
                <Table.Summary.Cell index={4} align="right">
                  <span style={{ color: "#0f766e", fontWeight: "bold" }}>
                    {formatValue(totalComm)}
                  </span>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={5} align="right">
                  <div style={{ paddingRight: "24px" }}>
                    <span style={{ color: "#1a1a1a", fontWeight: "bold" }}>
                      {formatValue(grandTotal)}
                    </span>
                  </div>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </Table.Summary>
          )
        }}
      />
    </DataTableBudget>

  )
}

export default CategorySplitCard
