import React, { useEffect, useState } from "react"
import { Select, Button, Spin, Card, Row, Col } from "antd"
import { DatabaseOutlined, ReloadOutlined, RiseOutlined, WalletOutlined, LockOutlined, DownloadOutlined } from "@ant-design/icons"
import { inject, observer } from "mobx-react"
import { exportBudgetDashboard } from "../components/exportHelper"
import { isGranted, L } from "@lib/abpUtility"
import { filterOptions, formatNumber } from "@lib/helper"
import Stores from "@stores/storeIdentifier"
import BudgetStore from "@stores/budget/budgetStore"
import { ReactComponent as BudgetIcon } from "@assets/icons/Budget.svg"

import BudgetSummaryCard from "../../components/BudgetSummaryCard"
import TownshipBalanceCard from "../components/TownshipBalanceCard"
import PhaseBalanceCard from "../components/PhaseBalanceCard"
// import BudgetTypeCard from "../components/BudgetTypeCard"
// import CategorySplitCard from "../components/CategorySplitCard"

import { appPermissions } from "@lib/appconst"



type IProps = {
  budgetStore: BudgetStore
}

const BudgetBalanceTab = inject(
  Stores.BudgetStore
)(
  observer((props: IProps) => {
    const { budgetStore } = props
    const [townshipId, setTownshipId] = useState<number | undefined>(undefined)
    const [refreshing, setRefreshing] = useState(false)
    const [exporting, setExporting] = useState(false)

    // Automatically select the first township when the list is loaded
    useEffect(() => {
      if (
        budgetStore.listTownship &&
        budgetStore.listTownship.length > 0 &&
        townshipId === undefined
      ) {
        setTownshipId(budgetStore.listTownship[0].id)
      }
    }, [budgetStore.listTownship, townshipId])

    // Query balance datasets when Township selection changes
    useEffect(() => {
      if (townshipId) {
        fetchData()
      }
    }, [townshipId])

    const fetchData = async () => {
      if (!townshipId) return
      setRefreshing(true)
      try {
        await Promise.all([
          budgetStore.getBalanceTownship(townshipId),
          // budgetStore.getBalancePhase(townshipId),
          // budgetStore.getBalanceBudget(townshipId),
          // budgetStore.getBalanceCategory(townshipId),
        ])
      } finally {
        setRefreshing(false)
      }
    }

    const isLoading = budgetStore.isLoading

    // Detect if we have real data returned by the backend


    // Data merging/selection logic
    const townshipData = budgetStore.balanceTownship

    const phaseData = townshipData.phaseBalances ?? []

    const budgetData = townshipData.budgetBalances ?? []

    const categoryData = townshipData.categoryBalances ?? []

    // Extract active phase name to display in the funds subtitle
    // const activePhase = (phaseData ?? []).find(
    //   (p: any) =>
    //     p.status?.toString()?.toLowerCase() === "active" ||
    //     p.status?.toString() === "0" ||
    //     p.status === 0
    // )
    // const activePhaseName = activePhase ? activePhase.phaseName : ""

    const total = townshipData.totalBudget ?? 0
    const used = townshipData.totalUsed ?? 0
    const available = townshipData.totalAvailable ?? 0
    const reserved = townshipData.totalReserved

    const totalVal = total || 1
    const usedPct = (used / totalVal) * 100
    const availablePct = (available / totalVal) * 100
    const reservedPct = (reserved / totalVal) * 100

    const summaryCards = [
      {
        title: L("BUDGET_DASHBOARD_TOTAL_BUDGET"),
        value: formatNumber(total),
        sub: "VNĐ",
        color0: "#F0F6FF",
        color60: "#DBEAFE",
        color: "#BFDBFE",
        borderColor: "rgba(29, 111, 184, 0.18)",
        textColor: "#1D6FB8",
        valueColor: "#1E40AF",
        iconGradient: "linear-gradient(135deg, #60A5FA 0%, #1D6FB8 100%)",
        iconShadow: "0px 3px 10px rgba(29, 111, 184, 0.35)",
        accentGradient: "linear-gradient(180deg, #60A5FA 0%, #1D6FB8 100%)",
        icon: <DatabaseOutlined style={{ color: "#ffffff", fontSize: 18 }} />,
      },
      {
        title: L("BUDGET_DASHBOARD_TOTAL_USED"),
        value: formatNumber(used),
        sub: `VNĐ - ${usedPct.toFixed(2)}%`,
        color0: "#F0FDF4",
        color60: "#DCFCE7",
        color: "#BBF7D0",
        borderColor: "rgba(16, 120, 64, 0.18)",
        textColor: "#059669",
        valueColor: "#065F46",
        iconGradient: "linear-gradient(135deg, #34D399 0%, #059669 100%)",
        iconShadow: "0px 3px 10px rgba(16, 185, 129, 0.35)",
        accentGradient: "linear-gradient(180deg, #34D399 0%, #059669 100%)",
        icon: <RiseOutlined style={{ color: "#ffffff", fontSize: 18 }} />,
      },
      {
        title: L("BUDGET_DASHBOARD_TOTAL_AVAILABLE"),
        value: formatNumber(available),
        sub: `VNĐ - ${availablePct.toFixed(2)}%`,
        color0: "#FFFBEB",
        color60: "#FEF3C7",
        color: "#FDE68A",
        borderColor: "rgba(180, 120, 29, 0.18)",
        textColor: "#B45309",
        valueColor: "#92400E",
        iconGradient: "linear-gradient(135deg, #FCD34D 0%, #D97706 100%)",
        iconShadow: "0px 3px 10px rgba(217, 119, 6, 0.35)",
        accentGradient: "linear-gradient(180deg, #FCD34D 0%, #D97706 100%)",
        icon: <WalletOutlined style={{ color: "#ffffff", fontSize: 18 }} />,
      },
      {
        title: L("BUDGET_DASHBOARD_TOTAL_RESERVED"),
        value: formatNumber(reserved),
        sub: `VNĐ - ${reservedPct.toFixed(2)}%`,
        color0: "#FFF5F5",
        color60: "#FEE2E2",
        color: "#FECACA",
        borderColor: "rgba(185, 28, 28, 0.18)",
        textColor: "#DC2626",
        valueColor: "#991B1B",
        iconGradient: "linear-gradient(135deg, #F87171 0%, #DC2626 100%)",
        iconShadow: "0px 3px 10px rgba(220, 38, 38, 0.35)",
        accentGradient: "linear-gradient(180deg, #F87171 0%, #DC2626 100%)",
        icon: <LockOutlined style={{ color: "#ffffff", fontSize: 18 }} />,
      },
    ]

    const handleExport = async () => {
      if (!townshipId) return
      setExporting(true)
      try {
        const township = (budgetStore.listTownship ?? []).find((t: any) => t.id === townshipId)
        const townshipName = township ? township.name : "Township"

        exportBudgetDashboard({
          townshipName,
          total,
          used,
          reserved,
          available,
          usedPct,
          reservedPct,
          availablePct,
          phaseData,
          budgetData,
          categoryData,
        })
      } finally {
        setExporting(false)
      }
    }

    return (
      <div>
        {/* Township Selector Bar */}
        <Card className="phase-township-selector">
          <div className="phase-township-selector-content">
            <div style={{ display: "flex", alignItems: "center" }}>
              <span className="township-label">
                <BudgetIcon /> {L("BUDGET_TOWNSHIP")}:
              </span>
              <Select
                showSearch
                placeholder={L("BUDGET_SELECT_TOWNSHIP")}
                filterOption={filterOptions}
                value={townshipId}
                onChange={(val) => setTownshipId(val)}
                style={{ width: 250 }}
              >
                {(budgetStore.listTownship ?? []).map((t: any) => (
                  <Select.Option key={t.id} value={t.id}>
                    {t.name}
                  </Select.Option>
                ))}
              </Select>
              <span style={{ color: "#888", fontSize: "13px", marginLeft: "12px" }}>
                {L("BUDGET_TYPE_DEFINITIONS_SELECT_TOWNSHIP")}
              </span>
            </div>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <Button
                className="btn-budget-green"
                icon={<ReloadOutlined />}
                onClick={fetchData}
                disabled={!townshipId || isLoading || refreshing}
                loading={isLoading || refreshing}
              >
                {L("BUDGET_DASHBOARD_BTN_REFRESH")}
              </Button>
              {isGranted(appPermissions.budgetDashboard.export) && <Button
                className="btn-budget-primary"
                icon={<DownloadOutlined />}
                onClick={handleExport}
                disabled={!townshipId || isLoading || exporting}
                loading={exporting}
              >
                {L("EXPORT_REPORT")}
              </Button>}
            </div>
          </div>
        </Card>

        {/* Main Dashboard Panel */}
        {!townshipId ? (
          <div style={{ padding: "40px", textAlign: "center", color: "#888" }}>
            {L("BUDGET_DASHBOARD_SELECT_TOWNSHIP_PROMPT")}
          </div>
        ) : (
          <Spin spinning={isLoading}>
            <div className="budget-summary">
              {/* Summary Cards Row */}
              <Row gutter={[16, 16]} style={{ marginBottom: "16px" }}>
                {summaryCards.map((card, idx) => (
                  <Col xs={24} sm={12} md={6} key={idx}>
                    <BudgetSummaryCard {...card} />
                  </Col>
                ))}
              </Row>

              {/* 1. Mức độ sử dụng tổng thể */}
              <TownshipBalanceCard balance={townshipData} />

              {/* 2. Số dư theo Phase */}
              <PhaseBalanceCard
                phases={phaseData}
                isLoading={isLoading}
              />

              {/* 3. Số dư theo Quỹ */}
              {/* <BudgetTypeCard
                budgets={budgetData}
                activePhaseName={activePhaseName}
                isLoading={isLoading}
              /> */}

              {/* 4. Số dư theo Hạng mục */}
              {/* <CategorySplitCard
                categories={categoryData}
                isLoading={isLoading}
              /> */}
            </div>
          </Spin>
        )}
      </div>
    )
  })
)

export default BudgetBalanceTab
