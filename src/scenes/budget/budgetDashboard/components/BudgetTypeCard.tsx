import DataTableBudget from "@components/DataTable/DataTableBudget"
import { L } from "@lib/abpUtility"
import { Progress, Table } from "antd"
import React from "react"

interface BudgetBalanceItem {
  BudgetId?: string
  budgetId?: string
  BudgetType?: string
  budgetType?: string
  displayName?: string
  sortorder?: number
  allocatedAmount?: number
  availableBalance?: number
  consumedAmount?: number
  usagePercentage?: number
}

interface BudgetTypeProps {
  budgets: BudgetBalanceItem[]
  activePhaseName?: string
  isLoading?: boolean
}

const formatValue = (val: number | undefined) => {
  if (val === undefined || val === null) return "--"
  return val.toLocaleString("vi-VN")
}

const BudgetTypeCard: React.FC<BudgetTypeProps> = ({
  budgets = [],
  activePhaseName = "",
  isLoading = false,
}) => {
  // Sort by sortorder/sortOrder
  const sortedBudgets = [...budgets].sort((a, b) => {
    const sortA = a.sortorder ?? (a as any).sortOrder ?? 0
    const sortB = b.sortorder ?? (b as any).sortOrder ?? 0
    return sortA - sortB
  })

  const columns = [
    {
      title: L("BUDGET_DASHBOARD_FUND_COL_FUND"),
      key: "fund",
      render: (_: any, record: BudgetBalanceItem) => {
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
      title: L("BUDGET_DASHBOARD_FUND_COL_ALLOCATED"),
      dataIndex: "allocatedAmount",
      key: "allocatedAmount",
      align: "right" as const,
      render: (val: number) => formatValue(val),
    },
    {
      title: L("BUDGET_DASHBOARD_FUND_COL_USED"),
      dataIndex: "consumedAmount",
      key: "consumedAmount",
      align: "right" as const,
      render: (val: number) => formatValue(val),
    },
    {
      title: L("BUDGET_DASHBOARD_FUND_COL_RESERVED"),
      key: "reserved",
      align: "right" as const,
      render: (_: any, record: BudgetBalanceItem) => {
        const allocated = record.allocatedAmount ?? 0
        const used = record.consumedAmount ?? 0
        const available = record.availableBalance ?? 0
        const reserved = Math.max(0, allocated - used - available)
        return formatValue(reserved)
      },
    },
    {
      title: L("BUDGET_DASHBOARD_FUND_COL_AVAILABLE"),
      dataIndex: "availableBalance",
      key: "availableBalance",
      align: "right" as const,
      render: (val: number) => formatValue(val),
    },
    {
      title: "%",
      key: "usage",
      align: "right" as const,
      width: 190,
      render: (_: any, record: BudgetBalanceItem) => {
        const allocated = record.allocatedAmount ?? 0
        const used = record.consumedAmount ?? 0
        const available = record.availableBalance ?? 0
        const reserved = Math.max(0, allocated - used - available)
        const pct = allocated > 0 ? ((used + reserved) / allocated) * 100 : 0

        let strokeColor = "linear-gradient(90deg, #34D399 0%, #16A34A 100%)" // Green
        if (pct > 95) strokeColor = "linear-gradient(90deg, #F87171 0%, #DC2626 100%)" // Red
        else if (pct > 80) strokeColor = "linear-gradient(90deg, #FBBF24 0%, #B45309 100%)" // Orange/yellow

        return (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              justifyContent: "flex-end",
            }}
          >
            <div style={{ width: 80 }}>
              <Progress
                percent={parseFloat(pct.toFixed(0))}
                strokeColor={strokeColor}
                showInfo={false}
                size="small"
              />
            </div>
            <span
              style={{
                fontSize: "12px",
                fontWeight: "bold",
                color: strokeColor,
                minWidth: "32px",
                textAlign: "right",
              }}
            >
              {pct.toFixed(0)}%
            </span>
          </div>
        )
      },
    },
  ]

  const subtitleText = `${L("BUDGET_DASHBOARD_UNIT_VND")}${activePhaseName ? ` · Phase ${activePhaseName}` : ""
    }`

  return (



    <DataTableBudget style={{ marginBottom: "16px", borderRadius: 16 }} title={<div >
      <span
        style={{
          fontSize: 16,
          fontWeight: 700,
          margin: 0,
          color: "#1a1a1a",
        }}
      >
        {L("BUDGET_DASHBOARD_FUNDS_TITLE")}
      </span>
      <div style={{ fontSize: "11px", color: "#888", marginTop: "2px" }}>
        {subtitleText}
      </div>
    </div>}>
      <Table
        dataSource={sortedBudgets}
        columns={columns}
        rowKey={(record: any) =>
          record.BudgetId || record.budgetId || record.budgetType
        }
        pagination={false}
        loading={isLoading}
        size="middle"
        scroll={{ x: "max-content" }}
      />
    </DataTableBudget>
  )
}

export default BudgetTypeCard
