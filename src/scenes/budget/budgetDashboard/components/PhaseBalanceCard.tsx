import DataTableBudget from "@components/DataTable/DataTableBudget"
import { L } from "@lib/abpUtility"
import { BudgetPhaseStatusEnum } from "@lib/enum"
import { Progress, Table, } from "antd"
import React from "react"

interface PhaseBalanceItem {
  phaseId: string
  phaseName: string
  status: BudgetPhaseStatusEnum
  allocatedAmount: number
  availableBalance: number
  consumedAmount: number
  usagePercentage: number
}

interface PhaseBalanceProps {
  phases: PhaseBalanceItem[]
  isLoading?: boolean
}

const formatValue = (val: number | undefined) => {
  if (val === undefined || val === null) return "--"
  return val.toLocaleString("vi-VN")
}

const PhaseBalanceCard: React.FC<PhaseBalanceProps> = ({
  phases = [],
  isLoading = false,
}) => {
  const getStatusTag = (status: BudgetPhaseStatusEnum) => {

    const isActive = status === BudgetPhaseStatusEnum.Active
    return <div
      className={`budget-status-tag ${isActive ? "green" : "red"}`}
    >
      ● {L(isActive ? "_ACTIVE" : "_INACTIVE")}
    </div>

  }

  const columns = [
    {
      title: L("BUDGET_DASHBOARD_PHASE_COL_NAME"),
      key: "phase",
      render: (_: any, record: PhaseBalanceItem) => (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
          }}
        >
          <span style={{ fontWeight: 700, color: "#1a1a1a", fontSize: "13px" }}>
            {record.phaseName}
          </span>
          {getStatusTag(record.status)}
        </div>
      ),
    },
    {
      title: L("BUDGET_DASHBOARD_PHASE_COL_ALLOCATED"),
      dataIndex: "allocatedAmount",
      key: "allocatedAmount",
      align: "right" as const,
      render: (val: number) => formatValue(val),
    },
    {
      title: L("BUDGET_DASHBOARD_PHASE_COL_USED"),
      dataIndex: "consumedAmount",
      key: "consumedAmount",
      align: "right" as const,
      render: (val: number) => formatValue(val),
    },
    {
      title: L("BUDGET_DASHBOARD_PHASE_COL_RESERVED"),
      dataIndex: "reservedAmount",
      key: "reservedAmount",
      align: "right" as const,
      render: (val: number) => formatValue(val),
    },
    {
      title: L("BUDGET_DASHBOARD_PHASE_COL_AVAILABLE"),
      dataIndex: "availableBalance",
      key: "availableBalance",
      align: "right" as const,
      render: (val: number) => formatValue(val),
    },
    {
      title: "%",
      key: "usagePercentage",
      dataIndex: "usagePercentage",
      align: "right" as const,
      width: 190,
      render: (usagePercentage: any, record: PhaseBalanceItem) => {
        // Custom colors matching the user image
        const isLocked = record.status === BudgetPhaseStatusEnum.Inactive
        let strokeColor = "linear-gradient(90deg, #34D399 0%, #16A34A 100%)" // Green

        if (isLocked) {
          strokeColor = "linear-gradient(90deg, #F87171 0%, #DC2626 100%)" // Red for locked phase
        } else if (usagePercentage > 95) {
          strokeColor = "linear-gradient(90deg, #F87171 0%, #DC2626 100%)" // Red
        } else if (usagePercentage > 50) {
          strokeColor = "linear-gradient(90deg, #FBBF24 0%, #B45309 100%)" // Orange/yellow
        }

        return (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              justifyContent: "flex-end",
            }}
          >
            <div style={{ width: 80 }}>
              <Progress
                percent={parseFloat(usagePercentage.toFixed(0))}
                strokeColor={strokeColor}
                showInfo={false}
                size="small"
              />
            </div>
            <span
              style={{
                fontSize: 12,
                fontWeight: "bold",
                color: strokeColor,
                minWidth: 32,
                textAlign: "right",
              }}
            >
              {usagePercentage.toFixed(0)}%
            </span>
          </div>
        )
      },
    },
  ]

  return (
    <DataTableBudget
      style={{ marginBottom: "16px", borderRadius: 16 }}
      title={<div >
        <span
          style={{
            fontSize: "16px",
            fontWeight: 700,
            margin: 0,
            color: "#1a1a1a",
          }}
        >
          {L("BUDGET_DASHBOARD_PHASE_BALANCE_TITLE")}
        </span>
        <div style={{ fontSize: "11px", color: "#888", marginTop: "2px" }}>
          {L("BUDGET_DASHBOARD_UNIT_VND")}
        </div>
      </div>}
    >
      <Table
        dataSource={phases}
        columns={columns}
        rowKey={(record) => record.phaseId}
        pagination={false}
        loading={isLoading}
        size="middle"
        scroll={{ x: "max-content" }}
      />
    </DataTableBudget>

  )
}

export default PhaseBalanceCard
