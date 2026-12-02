import { CloseOutlined } from "@ant-design/icons"
import { isGranted, L } from "@lib/abpUtility"
import { BudgetPhaseStatusEnum, PhaseTypeEnum, } from "@lib/enum"
import { Button, Col, Modal, Row, } from "antd"
import React, { useEffect } from "react"
import "../../budget.less"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import BudgetStore from "@stores/budget/budgetStore"
import { getPhaseTypeName } from ".."
import { formatNumber, renderDateTime } from "@lib/helper"
import { appPermissions } from "@lib/appconst"

type Props = {
  budgetStore?: BudgetStore
  visible: boolean
  onCancel: () => void
  phaseId?: number
  townshipName?: string
  onEdit?: (phase: any) => void
  isDeleted?: boolean
  onConfirmDelete: () => void
}

const ModalDetailPhase: React.FC<Props> = inject(Stores.BudgetStore)(
  observer(({
    budgetStore,
    visible,
    onCancel,
    phaseId,
    townshipName = "",
    onEdit,
    isDeleted,
    onConfirmDelete
  }) => {
    useEffect(() => {
      if (visible && phaseId !== undefined && budgetStore) {
        budgetStore.getPhaseDetail({ phaseId })
      }
    }, [visible, phaseId, budgetStore])

    const phase = budgetStore?.phaseDetail
    const isLoaded = phase && phase.id === phaseId

    if (!visible) return null

    const isActive = isLoaded && (phase.status === BudgetPhaseStatusEnum.Active)
    const phaseTypeName = getPhaseTypeName(phase.phaseType)

    const phaseStatusName = isActive ? L("_ACTIVE") : L("_INACTIVE")



    const handleEdit = () => {
      if (onEdit && phase) {
        onEdit(phase)
      }
    }

    return (
      <Modal
        width={950}
        style={{ top: 100 }}
        open={visible}
        onCancel={onCancel}
        className="budget-detail-modal"
        closeIcon={<CloseOutlined />}
        footer={null}
        destroyOnClose
        loading={!isLoaded}
        maskClosable={false}
        title={
          <div  >
            <div style={{ fontSize: "20px", fontWeight: 700, color: isDeleted ? "#DC2626" : "#1c1c1c" }}>
              {L(isDeleted ? "PHASE_LOCK_CONFIRM_TITLE" : "PHASE_DETAIL_TITLE")} {!isDeleted ? `– ${phase.phaseName}` : ""}
            </div>
            {
              isDeleted ?
                <div style={{ fontSize: "12px", color: "#DC2626", marginTop: 4, fontWeight: "normal" }}>
                  {L("PHASE_DELETE_WARNING")}
                </div> :
                <div style={{ fontSize: "12px", color: "#8c8c8c", marginTop: 4, fontWeight: "normal" }}>
                  {isLoaded ? `${phaseTypeName} · ${townshipName} · ${L("CREATED")}: ${renderDateTime(phase.creationTime)}` : "--"}
                </div>
            }
          </div>
        }
      >

        <Row gutter={[16, 16]} className="budget-detail-row-line">
          <Col span={12}>
            <div className="budget-detail-row">
              <span className="row-label">{L("PHASE_DETAIL_NAME")}</span>
              <span className="row-value" style={{ fontWeight: 700, color: "#1a1a1a" }}>{phase.phaseName}</span>
            </div>
          </Col>
          <Col span={12}>
            <div className="budget-detail-row">
              <span className="row-label">{L("PHASE_DETAIL_UNITS_MAPPED")}</span>
              <span className="row-value" style={{ color: "#1a1a1a" }}>{phase.unitCount ?? 0} units</span>
            </div>
          </Col>
        </Row>

        <Row gutter={[16, 16]} className="budget-detail-row-line">
          <Col span={12}>
            <div className="budget-detail-row">
              <span className="row-label">{L("PHASE_DETAIL_TYPE")}</span>
              <span className="row-value">
                <div className={`budget-status-tag ${phase.phaseType === PhaseTypeEnum.Sales ? "red" : "blue"}`}>
                  {phaseTypeName}
                </div>
              </span>
            </div>
          </Col>
          <Col span={12}>
            <div className="budget-detail-row">
              <span className="row-label">{L("PHASE_DETAIL_TOWERS")}</span>
              <span className="row-value" style={{ color: "#1a1a1a" }}>{phase.blocks?.map((i) => i?.name)?.join(", ")} </span>
            </div>
          </Col>
        </Row>

        <Row gutter={[16, 16]} className="budget-detail-row-line">
          <Col span={12}>
            <div className="budget-detail-row">
              <span className="row-label">{L("PHASE_DETAIL_STATUS")}</span>
              <span className="row-value">
                <div className={`budget-status-tag ${isActive ? "green" : "red"}`}>
                  ● {phaseStatusName}
                </div>
              </span>
            </div>
          </Col>
          <Col span={12}>
            <div className="budget-detail-row">
              <span className="row-label">{L("PHASE_DETAIL_TOWNSHIP")}</span>
              <span className="row-value" style={{ color: "#1a1a1a" }}>{townshipName || "--"}</span>
            </div>
          </Col>
        </Row>

        <Row gutter={[16, 16]} className="budget-detail-row-line no-border">
          <Col span={12}>
            <div className="budget-detail-row">
              <span className="row-label">{L("PHASE_DETAIL_BUDGET")}</span>
              <span className="row-value budget-value">
                {formatNumber(phase.phaseBudget ?? 0)} VNĐ
              </span>
            </div>
          </Col>
          <Col span={12}>
            <div className="budget-detail-row">
              <span className="row-label">{L("PHASE_DETAIL_CREATED_DATE")}</span>
              <span className="row-value" style={{ color: "#1a1a1a" }}>{renderDateTime(phase.creationTime) || "--"}</span>
            </div>
          </Col>
        </Row>


        <div className="budget-footer-actions">
          <Button className="btn-budget-secondary" onClick={onCancel}>
            {L("BTN_CLOSE")}
          </Button>

          {isDeleted && isGranted(appPermissions.budgetPhase.delete) && (
            <Button
              className="btn-budget-red"
              onClick={onConfirmDelete}
              loading={budgetStore?.isLoading}
              disabled={budgetStore?.isLoading}
            >
              {L("CONFIRM_DELETE")}
            </Button>
          )}
          {!isDeleted && isGranted(appPermissions.budgetPhase.update) && <Button
            className="btn-budget-orange"
            onClick={handleEdit}
          >
            {L("PROMOTIONS_BTN_EDIT")}
          </Button>}
        </div>
      </Modal>
    )
  })
)

export default ModalDetailPhase
