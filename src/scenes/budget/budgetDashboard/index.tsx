import { isGranted, L } from "@lib/abpUtility"
import { appPermissions } from "@lib/appconst"
import BudgetStore from "@stores/budget/budgetStore"
import Stores from "@stores/storeIdentifier"
import { Tabs, TabsProps } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import { Navigate } from "react-router-dom"

import BudgetBalanceTab from "./tabs/BudgetBalanceTab"
import BudgetReportTab from "./tabs/BudgetReportTab"

import "../budget.less"
import "./budgetDashboard.less"

type IProps = {
  budgetStore: BudgetStore
}

const tabKeys = {
  balance: "balance",
  report: "report",
}

const BudgetDashboard = inject(Stores.BudgetStore)(
  observer((props: IProps) => {
    const { budgetStore } = props
    const canViewBalance = isGranted(appPermissions.budgetDashboard.read)
    const canViewReport = isGranted(appPermissions.budgetReport.read)
    const [activeTab, setActiveTab] = useState(
      canViewBalance ? tabKeys.balance : tabKeys.report
    )

    // Township list is shared by both tabs
    useEffect(() => {
      budgetStore.getTownShips()
    }, [])

    // Route accepts either page permission, so guard here when no tab is readable
    if (!canViewBalance && !canViewReport) {
      return <Navigate to="/exception?type=401" replace />
    }

    return (
      <div className="budget-page">
        {/* Header */}

        <Tabs
          className="custom-tabs budget-dashboard-tabs"
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            canViewBalance && {
              key: tabKeys.balance,
              label: L("BUDGET_REPORT_TAB_BALANCE"),
              children: <BudgetBalanceTab budgetStore={budgetStore} />,
            },
            canViewReport && {
              key: tabKeys.report,
              label: L("BUDGET_REPORT_TAB_REPORT"),
              children: <BudgetReportTab budgetStore={budgetStore} />,
            },
          ].filter(Boolean) as TabsProps["items"]}
        />
      </div>
    )
  })
)

export default BudgetDashboard
