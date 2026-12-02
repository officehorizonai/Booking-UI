import { CloseOutlined } from "@ant-design/icons"
import { isGranted, L } from "@lib/abpUtility"
import BudgetStore from "@stores/budget/budgetStore"
import Stores from "@stores/storeIdentifier"
import { Button, Modal, } from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect, useState } from "react"
import "../../budget.less"
import ModalConfirmAdjustment from "./ModalConfirmAdjustment"
import withRouter from "@components/Layout/Router/withRouter"
import { formatNumber, renderDateTime } from "@lib/helper"
import { AdjustmentStatusEnum } from "@lib/enum"
import { appPermissions } from "@lib/appconst"

type Props = {
  budgetStore: BudgetStore
  visible: boolean
  onCancel: () => void
  requestId?: any
  onSuccess?: () => void
}

const ModalDetailAdjustment = inject(Stores.BudgetStore)(
  observer(({ budgetStore, visible, onCancel, requestId, onSuccess }: Props) => {
    const [approveModalVisible, setApproveModalVisible] = useState(false)
    const [rejectModalVisible, setRejectModalVisible] = useState(false)

    useEffect(() => {
      if (visible && requestId) {
        budgetStore.getRequestDetail(requestId)
      }
    }, [visible, requestId])

    const { requestDetail: data, isLoadingDetail } = budgetStore

    const isPending = data && [AdjustmentStatusEnum.Pending, AdjustmentStatusEnum.WaitingApproval].includes(data.status)

    const getStatusTag = (status: any) => {
      switch (status) {
        case AdjustmentStatusEnum.Confirmed:
          return <span className="budget-status-tag green">● {L("BUDGET_ADJ_SUMMARY_APPROVED")}</span>
        case AdjustmentStatusEnum.Rejected:
          return <span className="budget-status-tag red">● {L("BUDGET_ADJ_SUMMARY_REJECTED")}</span>
        case AdjustmentStatusEnum.WaitingApproval:
          return <span className="budget-status-tag orange">● {L("BUDGET_ADJ_SUMMARY_WAITING_APPROVE")}</span>
        default:
          return <span className="budget-status-tag orange">● {L("BUDGET_ADJ_SUMMARY_PENDING")}</span>
      }
    }

    const formattedIndex = data?.indexStr
      ? (data.indexStr.startsWith("#") ? data.indexStr : `#${data.indexStr}`)
      : (data?.id ? `#${data.id.toString().substring(0, 8).toUpperCase()}` : "")

    const handleApproveConfirm = async (note: string) => {
      if (!budgetStore || !data) return
      await budgetStore.approveAdjustment(data.id, { note })
      setApproveModalVisible(false)
      onSuccess?.()
      onCancel()
    }

    const handleRejectConfirm = async (reason: string) => {
      if (!budgetStore || !data) return
      await budgetStore.rejectAdjustment(data.id, { reason })
      setRejectModalVisible(false)
      onSuccess?.()
      onCancel()
    }

    const renderDecisionBanner = () => {
      const isRejected = data.status === AdjustmentStatusEnum.Rejected
      const isConfirmed = data.status === AdjustmentStatusEnum.Confirmed
      if (!isRejected && !isConfirmed) return null

      const config = isRejected
        ? { bg: "#fff1f0", border: "#ffccc7", titleColor: "#ff4d4f", labelKey: "BUDGET_ADJ_CONFIRM_REJECT_REASON_LABEL" }
        : { bg: "#f6ffed", border: "#b7eb8f", titleColor: "#52c41a", labelKey: "BUDGET_ADJ_CONFIRM_APPROVE_NOTE_LABEL" }

      return (
        <div style={{ padding: 14, background: config.bg, borderRadius: 8, border: `1px solid ${config.border}` }}>
          {/* Header row: label left, approver + date right */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
            <div style={{ fontWeight: 700, color: config.titleColor, fontSize: "13px" }}>
              {L(config.labelKey)}
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 6, flexShrink: 0 }}>

              <span style={{ color: "#595959", fontWeight: 500 }}>
                {data.approverName ?? `#${data.approverId}`}
              </span>
              <span>•</span>
              <span style={{ color: "#8c8c8c" }}>
                {data.decisionDate ? renderDateTime(data.decisionDate) : ""}
              </span>

            </div>
          </div>
          {/* Note content */}
          {data.approvalNote && (
            <div style={{ color: "#595959", fontSize: "13px", marginTop: "10px", paddingTop: "10px", borderTop: `1px solid ${config.border}`, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
              {data.approvalNote}
            </div>
          )}
        </div>
      )
    }

    return (
      <>
        <Modal
          width={750}
          style={{ top: 80 }}
          open={visible}
          onCancel={onCancel}
          className="budget-detail-modal"
          closeIcon={<CloseOutlined />}
          footer={null}
          destroyOnClose
          loading={isLoadingDetail}
          maskClosable={false}
          title={
            <div>
              <div style={{ fontSize: "20px", fontWeight: "bold", color: "#8c111c" }}>
                {L("BUDGET_ADJ_DETAIL_TITLE")} {formattedIndex}
              </div>
              {data?.id && (
                <div style={{ fontSize: "13px", color: "#8c8c8c", marginTop: "4px", fontWeight: "normal" }}>
                  {data.phaseId ? L("BUDGET_ADJ_OPTION_PHASE") : L("BUDGET_ADJ_OPTION_TOWNSHIP")} · {data.targetName || data.townshipName || data.phaseName || "--"}
                </div>
              )}
            </div>
          }
        >

          <>
            <div className="budget-detail-list">
              <div className="budget-detail-row">
                <span className="row-label">{L("BUDGET_ADJ_DETAIL_ADJ_TYPE")}</span>
                <span className={`budget-status-tag ${data.phaseId ? 'blue' : 'gray'} none-border`} >

                  {data.phaseId ? L("BUDGET_DETAIL_PHASE") : L("BUDGET_MODAL_TOWNSHIP")}
                </span>
              </div>
              <div className="budget-detail-row">
                <span className="row-label">{L("BUDGET_ADJ_CODE")}</span>
                <span className="row-value">
                  {data.code}
                </span>
              </div>

              <div className="budget-detail-row">
                <span className="row-label">{L("BUDGET_ADJ_DETAIL_TARGET")}</span>
                <span className="row-value" style={{ fontWeight: "bold", color: "#1f1f1f" }}>
                  {data.targetName || data.townshipName || data.phaseName || "--"}
                </span>
              </div>

              <div className="budget-detail-row">
                <span className="row-label">{L("BUDGET_ADJ_DETAIL_OLD_VAL")}</span>
                <span className="row-value"  >
                  {formatNumber(data.oldValue ?? 0)} VNĐ
                </span>
              </div>

              <div className="budget-detail-row">
                <span className="row-label">{L("BUDGET_ADJ_DETAIL_NEW_VAL")}</span>
                <span className="row-value" style={{ fontWeight: "bold" }}>
                  {formatNumber(data.newValue ?? 0)} VNĐ
                </span>
              </div>

              <div className="budget-detail-row">
                <span className="row-label">{L("BUDGET_ADJ_DETAIL_REASON")}</span>
                <span className="row-value" style={{ color: "#1f1f1f" }}>
                  {data.reason || "--"}
                </span>
              </div>

              <div className="budget-detail-row">
                <span className="row-label">{L("BUDGET_ADJ_DETAIL_REQUESTER")}</span>
                <span className="row-value" style={{ color: "#1f1f1f" }}>
                  {data.requesterName || L("BUDGET_ADJ_DETAIL_REQUESTER_DEFAULT")}
                </span>
              </div>

              <div className="budget-detail-row">
                <span className="row-label">{L("BUDGET_ADJ_DETAIL_DATE_LABEL")}</span>
                <span className="row-value" style={{ color: "#1f1f1f" }}>
                  {data.createdDate ? renderDateTime(data.createdDate) : "--"}
                </span>
              </div>

              <div className="budget-detail-row">
                <span className="row-label">{L("BUDGET_ADJ_DETAIL_STATUS")}</span>
                <span className="row-value">{getStatusTag(data.status)}</span>
              </div>
            </div>

            {renderDecisionBanner()}

            <div className="budget-footer-actions">
              <Button
                className="btn-budget-secondary"
                onClick={onCancel}
              >
                {L("BUDGET_ADJ_DETAIL_BTN_CLOSE")}
              </Button>
              {isPending && (
                <>
                  {isGranted(appPermissions.budgetAdjustment.reject) && <Button
                    className="btn-budget-red"
                    onClick={() => setRejectModalVisible(true)}
                  >
                    {L("BUDGET_ADJ_BTN_REJECT")}
                  </Button>}
                  {isGranted(appPermissions.budgetAdjustment.approve) && <Button
                    className="btn-budget-green"
                    onClick={() => setApproveModalVisible(true)}
                  >
                    {L("BUDGET_ADJ_BTN_APPROVE")}
                  </Button>}
                </>
              )}
            </div>
          </>

        </Modal>

        {data && (
          <>
            <ModalConfirmAdjustment
              type="approve"
              visible={approveModalVisible}
              onCancel={() => setApproveModalVisible(false)}
              data={data}
              onConfirm={handleApproveConfirm}
            />

            <ModalConfirmAdjustment
              type="reject"
              visible={rejectModalVisible}
              onCancel={() => setRejectModalVisible(false)}
              data={data}
              onConfirm={handleRejectConfirm}
            />
          </>
        )}
      </>
    )
  })
)

export default withRouter(ModalDetailAdjustment)
