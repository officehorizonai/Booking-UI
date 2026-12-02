import React, { useState } from "react"
import { Menu, Typography } from "antd"
import { isGranted, L } from "@lib/abpUtility"
import TownShipProjectTower from "./townShip_project_tower"
import CustomerSource from "./customerSource"
import PaymentSetting from "./paymentSetting"
import PropertyType from "./propertyType"
import ProjectFacility from "./projectFacility"
import UnitFacility from "./unitFacility"
import View from "./view"
import UnitType from "./unitType"
import _ from "lodash"
import ConfigHoliday from "./configHoliday"
import FeeType from "./feeType"
import PhaseCode from "./phaseCode"
import BudgetTypeDefinitions from "../budget/budgetTypeDefinitions"
import BudgetPromotionTypes from "../budget/budgetPromotionType"
import WbsManagement from "../budget/wbsManagement"
import { appPermissionsBudget } from "@lib/appPermission.budget"

const { Title } = Typography

// Mỗi tab item có thể khai báo thêm `permission` để kiểm tra quyền truy cập.
// Các group (_group_*) sẽ tự động bị ẩn nếu không có item con nào được hiện.
const tabConfigs: {
  key: string
  value: string
  isGroup?: boolean
  groupKey?: string
  permission?: string
  notHeader?: boolean
}[] = [
    { key: "townShip_Project_Tower", value: "MASTER_DATA_TAB_TOWSHIP_PROJECT_TOWER" },
    { key: "productDesign", value: "MASTER_DATA_TAB_PRODUCT_DESIGN" },
    { key: "_group_payment_schedule", value: "GROUP_MASTER_DATA_PAMENT_SCHEDULE", isGroup: true },
    { key: "paymentSetting", value: "MASTER_DATA_TAB_PAYMENT_SCHEDULE", groupKey: "_group_payment_schedule" },
    { key: "PhaseCode", value: "MASTER_DATA_TAB_PHASE_CODE", groupKey: "_group_payment_schedule" },
    { key: "_group_feeType", value: "GROUP_MASTER_DATA_FEE_TYPE", isGroup: true },
    { key: "feeType", value: "MASTER_DATA_TAB_FEE_TYPE", groupKey: "_group_feeType" },
    { key: "_group_customer", value: "GROUP_MASTER_DATA_CUSTOMER", isGroup: true },
    { key: "source", value: "MASTER_DATA_TAB_SOURCE", groupKey: "_group_customer" },
    { key: "_group_product", value: "GROUP_MASTER_DATA_PRODUCT", isGroup: true },
    { key: "propertyType", value: "MASTER_DATA_TAB_UNIT_TYPE", groupKey: "_group_product" },
    { key: "projectFacility", value: "MASTER_DATA_TAB_PROJECT_FACILITY", groupKey: "_group_product" },
    { key: "unitFacility", value: "MASTER_DATA_TAB_UNIT_FACILITY", groupKey: "_group_product" },
    { key: "direction", value: "MASTER_DATA_TAB_DIRECTION", groupKey: "_group_product" },
    { key: "baseType", value: "MASTER_DATA_TAB_BASE_TYPE", groupKey: "_group_product" },
    { key: "_group_holiday", value: "GROUP_MASTER_DATA_HOLIDAY", isGroup: true },
    { key: "holiday", value: "MASTER_DATA_TAB_HOLIDAY", groupKey: "_group_holiday" },
    { key: "_group_budget", value: "GROUP_MASTER_DATA_BUDGET", isGroup: true },
    {
      key: "budgetTypeDefinitions",
      value: "BUDGET_TYPE_DEFINITIONS",
      groupKey: "_group_budget",
      permission: appPermissionsBudget.budgetType.page,
      notHeader: true
    },
    {
      key: "budgetPromotionType",
      value: "BUDGET_PROMOTION_TYPE",
      groupKey: "_group_budget",
      permission: appPermissionsBudget.budgetPromotionType.page,
      notHeader: true
    },
    {
      key: "wbsManagement",
      value: "BUDGET_WBS_MANAGEMENT",
      groupKey: "_group_budget",
      permission: appPermissionsBudget.budgetWBS.page,
      notHeader: true
    },
  ]

const tabKeys = tabConfigs.reduce((acc, t) => {
  acc[t.key] = t.value
  return acc
}, {} as Record<string, string>)

const MasterData = ({ }) => {
  const [menuActive, setMenuActive] = useState(tabKeys.townShip_Project_Tower)

  const changeMenu = (tabKey) => {
    setMenuActive(tabKey)
  }

  // Tính tập các group có ít nhất 1 item con được phép hiển thị
  const visibleGroupKeys = new Set(
    tabConfigs
      .filter((t) => !t.isGroup && (!t.permission || isGranted(t.permission)))
      .map((t) => t.groupKey)
      .filter(Boolean)
  )

  const menuItems = tabConfigs
    .filter((t) => {
      if (t.isGroup) return visibleGroupKeys.has(t.key)
      return !t.permission || isGranted(t.permission)
    })
    .map((t) => ({
      key: t.value,
      type: t.isGroup ? ("group" as const) : undefined,
      label: (
        <span
          className={`text-semi-bold ${t.isGroup ? "text-primary" : "text-gray"}`}
        >
          {L(t.value)}
        </span>
      ),
    }))

  return (
    <div className="flex h-100 w-100 ">
      <div
        className="flex column h-100"
        style={{
          maxWidth: 260,
          background: "#fff",
          borderRight: "1px solid #eee",
          padding: 4,
        }}
      >
        <Title
          level={4}
          style={{
            margin: 0,
            padding: 8,
            fontWeight: 700,
            borderBottom: "1px solid #6e6e6ea6",
          }}
        >
          {L("MASTER_DATA_MENU_TITLE")}
        </Title>
        <Menu
          mode="vertical"
          className="custom-menu"
          style={{ flex: 1, overflow: "scroll" }}
          selectedKeys={[menuActive]}
          items={menuItems as any}
          onClick={({ key }) => changeMenu(key)}
        />
      </div>
      <div
        className="p-1rem flex column gap-2 flex-1"
        style={{ maxWidth: "calc(100% - 260px) " }}
      >
        {!tabConfigs.find((t) => t.value === menuActive)?.notHeader && (
          <Title level={2} style={{ margin: 0, fontWeight: 700 }}>
            {L(menuActive)}
          </Title>
        )}

        {menuActive === tabKeys.townShip_Project_Tower && (
          <TownShipProjectTower />
        )}

        {menuActive === tabKeys.productDesign && <>COMING SOON</>}
        {menuActive === tabKeys.paymentSetting && <PaymentSetting />}
        {menuActive === tabKeys.PhaseCode && <PhaseCode />}
        {menuActive === tabKeys.feeType && <FeeType />}
        {menuActive === tabKeys.source && <CustomerSource />}
        {menuActive === tabKeys.propertyType && <PropertyType />}
        {menuActive === tabKeys.projectFacility && <ProjectFacility />}
        {menuActive === tabKeys.unitFacility && <UnitFacility />}
        {menuActive === tabKeys.direction && <View />}
        {menuActive === tabKeys.baseType && <UnitType />}
        {menuActive === tabKeys.holiday && <ConfigHoliday />}
        {menuActive === tabKeys.budgetTypeDefinitions && <BudgetTypeDefinitions />}
        {menuActive === tabKeys.budgetPromotionType && <BudgetPromotionTypes />}
        {menuActive === tabKeys.wbsManagement && <WbsManagement />}
      </div>
    </div>
  )
}
export default MasterData
