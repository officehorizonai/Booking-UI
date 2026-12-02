import React, { useEffect } from "react"
import withRouter from "@components/Layout/Router/withRouter"
import { isGranted, L } from "@lib/abpUtility"
import BudgetStore from "@stores/budget/budgetStore"
import Stores from "@stores/storeIdentifier"
import { Button, Modal, } from "antd"
import { CloseOutlined } from "@ant-design/icons"
import dayjs from "dayjs"
import { inject, observer } from "mobx-react"
import "../../budget.less"
import { getBudgetStatusTag } from "../column"
import { formatNumber, renderDate } from "@lib/helper"
import { appPermissions } from "@lib/appconst"

type Props = {
  budgetStore: BudgetStore
  visible: boolean
  onCancel: () => void
  townshipId?: any
  onRequestEdit?: (data: any) => void
}

const ModalDetailBudgetTownship = inject(Stores.BudgetStore)(
  observer(({ visible, onCancel, townshipId, onRequestEdit, budgetStore }: Props) => {
    useEffect(() => {
      if (visible && townshipId && budgetStore) {
        budgetStore.getTownshipBudget(townshipId)
      }
    }, [visible, townshipId, budgetStore])

    const data = budgetStore?.townshipBudget

    if (!visible || !data || Object.keys(data).length === 0) return null



    const getDaysRemaining = (endDateStr: string, status: string) => {
      if (status === "expired") return L("BUDGET_DETAIL_EXPIRED_TEXT")
      if (!endDateStr) return "--"
      const end = endDateStr.includes("/")
        ? dayjs(endDateStr, "DD/MM/YYYY")
        : dayjs(endDateStr)
      const days = end.diff(dayjs(), "day")
      if (days < 0) return L("BUDGET_DETAIL_EXPIRED_TEXT")
      return L("{0}_DAYS", days)
    }



    const desc = data.description
    const budgetVal = data.totalBudget ?? data.budget
    const formattedBudget = budgetVal != null ? formatNumber(budgetVal) : "--"

    return (
      <Modal
        width={750}
        style={{ top: 100 }}
        open={visible}
        onCancel={onCancel}
        className="budget-detail-modal"
        closeIcon={<CloseOutlined />}
        footer={null}
        loading={budgetStore?.isLoadingDetail}
        maskClosable={false}
        destroyOnClose
        title={`${L("BUDGET_DETAIL_TITLE")} — ${data.townshipName ?? ""}`}
      >
        <div className="budget-detail-list">
          <div className="budget-detail-row">
            <span className="row-label">{L("BUDGET_MODAL_TOWNSHIP")}</span>
            <span className="row-value font-bold">{data.townshipName}</span>
          </div>
          <div className="budget-detail-row">
            <span className="row-label">{L("BUDGET_MODAL_TOTAL_BUDGET")}</span>
            <span className="row-value text-primary font-bold"  >
              {formattedBudget} VNĐ
            </span>
          </div>
          <div className="budget-detail-row">
            <span className="row-label">{L("BUDGET_MODAL_EFFECTIVE_DATE")}</span>
            <span className="row-value">{renderDate(data.effectiveDate ?? data.startDate)}</span>
          </div>
          <div className="budget-detail-row">
            <span className="row-label">{L("BUDGET_MODAL_EXPIRY_DATE")}</span>
            <span className="row-value">{renderDate(data.expiryDate ?? data.endDate)}</span>
          </div>
          <div className="budget-detail-row">
            <span className="row-label">{L("BUDGET_STATUS")}</span>
            <span className="row-value">
              {getBudgetStatusTag(data.status)}
            </span>
          </div>
          <div className="budget-detail-row">
            <span className="row-label">{L("BUDGET_DETAIL_DAYS_REMAINING")}</span>
            <span className="row-value">
              {getDaysRemaining(data.expiryDate ?? data.endDate, data.status)}
            </span>
          </div>
          <div className="budget-detail-row">
            <span className="row-label">{L("BUDGET_MODAL_DESCRIPTION")}</span>
            <span className="row-value">{desc}</span>
          </div>
        </div>

        <div className="budget-footer-actions">
          <Button className="btn-budget-secondary" onClick={onCancel}>
            {L("BUDGET_DETAIL_CLOSE")}
          </Button>
          {isGranted(appPermissions.budgetTownship.update) &&
            <Button className="btn-budget-primary" onClick={() => onRequestEdit?.(data)}>
              {L("BUDGET_DETAIL_REQUEST_EDIT")}
            </Button>}
        </div>
      </Modal>
    )
  })
)

export default withRouter(ModalDetailBudgetTownship)
