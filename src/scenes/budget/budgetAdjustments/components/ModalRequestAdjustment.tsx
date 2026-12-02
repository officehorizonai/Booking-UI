import { CloseOutlined } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import BudgetStore from "@stores/budget/budgetStore"
import Stores from "@stores/storeIdentifier"
import { Button, Form, Input, Modal, Select, Row, Col, message } from "antd"
import BudgetInputNumber from "@components/FormItem/BudgetInputNumber"
import { inject, observer } from "mobx-react"
import React, { useEffect, useState } from "react"
import "../../budget.less"
import withRouter from "@components/Layout/Router/withRouter"
import { AdjustmentStatusEnum, AdjustmentTypeEnum, BudgetPhaseStatusEnum } from "@lib/enum"
import { filterOptions, formatNumber } from "@lib/helper"
import budgetService from "@services/budget/budgetService"
import { required, amountPositive, decimal18_4, reasonMax500 } from "@scenes/budget/budgetRules"

type Props = {
  budgetStore: BudgetStore
  visible: boolean
  onCancel: () => void
  onSuccess?: () => void
  initialType?: AdjustmentTypeEnum
  townshipId?: any
}

const ModalRequestAdjustment = inject(
  Stores.AppDataStore,
  Stores.BudgetStore
)(
  observer(({ budgetStore, visible, onCancel, onSuccess, townshipId, initialType = AdjustmentTypeEnum.Township }: Props) => {
    const [form] = Form.useForm()
    const [submitting, setSubmitting] = useState(false)

    // Form value states for real-time calculations

    const [selectedTownshipId, setSelectedTownshipId] = useState<number | undefined>(undefined)
    const [selectedPhaseId, setSelectedPhaseId] = useState<string | undefined>(undefined)
    const [currentBudget, setCurrentBudget] = useState<number>(0)
    const [proposedBudget, setProposedBudget] = useState<number>(0)

    useEffect(() => {
      if (visible) {
        form.resetFields()

        setSelectedTownshipId(townshipId)
        setSelectedPhaseId(undefined)
        setCurrentBudget(0)
        setProposedBudget(0)
        form.setFieldsValue({
          townshipId: townshipId,
          phaseId: undefined,
          currentBudget: undefined,
          newValue: undefined,
          reason: undefined,
        })
        budgetStore.getTownShips()
      } else {
        setSelectedTownshipId(undefined)

      }
    }, [visible, initialType])

    // Load phases when township changes (if type is Phase)
    useEffect(() => {
      if (selectedTownshipId && initialType === AdjustmentTypeEnum.Phase && budgetStore) {
        budgetStore.getPhases({ townshipId: selectedTownshipId, maxResultCount: 1000, status: BudgetPhaseStatusEnum.Active })
      }
    }, [selectedTownshipId, initialType])

    // Fetch township budget when township is selected (if type is Township)
    useEffect(() => {
      const fetchTownshipBudget = async () => {
        if (initialType === AdjustmentTypeEnum.Township && selectedTownshipId && budgetStore) {
          await budgetStore.getBudgetTownship({ townshipId: selectedTownshipId })
          const budgetVal = budgetStore.budgetTownship?.currentBudget ?? 0
          setCurrentBudget(budgetVal)
          form.setFieldValue("currentBudget", budgetVal ? `${formatNumber(budgetVal)} VNĐ` : "0 VNĐ")
        }
      }
      fetchTownshipBudget()
    }, [selectedTownshipId, initialType, budgetStore])

    // Set current budget when phase is selected
    useEffect(() => {
      const fetchPhaseBudget = async () => {
        if (initialType === AdjustmentTypeEnum.Phase && selectedPhaseId && budgetStore) {
          const res = await budgetService.getBudgetPhase({ phaseId: selectedPhaseId })
          const budgetVal = res?.currentBudget ?? 0
          setCurrentBudget(budgetVal)
          form.setFieldValue("currentBudget", budgetVal ? `${formatNumber(budgetVal)} VNĐ` : "0 VNĐ")
        }
      }
      fetchPhaseBudget()
    }, [selectedPhaseId, initialType, budgetStore])

    const handleOk = async () => {
      setSubmitting(true)
      try {
        if (!budgetStore) return
        const values = await form.validateFields()

        if (initialType === AdjustmentTypeEnum.Township) {
          const payload = {
            townshipId: values.townshipId,
            newValue: values.newValue,
            reason: values.reason,
          }
          const isValidRequest = await checkIsValidRequest(values.townshipId)
          if (isValidRequest) {
            message.warning(L("BUDGET_ADJ_TOWNSHIP_REQ_ERR"))
            return
          }
          await budgetStore.requestTownshipAdjustment(payload)
        } else {
          const payload = {
            phaseId: values.phaseId,
            newValue: values.newValue,
            reason: values.reason,
          }

          const isValidRequest = await checkIsValidRequest(values.townshipId, values.phaseId)
          if (isValidRequest) {
            message.warning(L("BUDGET_ADJ_PHASE_REQ_ERR"))
            return
          }

          await budgetStore.requestPhaseAdjustment(payload)
        }

        onSuccess?.()
        onCancel()
      } catch (error) {
        console.error("Submission failed:", error)
      } finally {
        setSubmitting(false)
      }
    }
    const checkIsValidRequest = async (townshipId: any, phaseId?: any) => {

      const params = {
        townshipId,
        phaseId,
        adjustmentType: phaseId ? AdjustmentTypeEnum.Phase : AdjustmentTypeEnum.Township,
        status: AdjustmentStatusEnum.Pending
      }
      const res = await budgetService.getRequestAdjustments(params)
      return res.totalCount > 0
    }
    // Difference calculations
    const diffAmount = proposedBudget - currentBudget
    const isIncrease = diffAmount > 0
    const isZero = diffAmount === 0

    return (
      <Modal
        width={650}
        open={visible}
        onCancel={onCancel}
        className="budget-detail-modal"
        maskClosable={false}
        title={
          <div>
            <div style={{ fontSize: "18px", fontWeight: "bold", color: "#c02428" }}>
              {initialType === AdjustmentTypeEnum.Township ? L("BUDGET_ADJ_REQ_TITLE_TOWNSHIP") : L("BUDGET_ADJ_REQ_TITLE_PHASE")}
            </div>
            <div style={{ fontSize: "12px", color: "#8c8c8c", marginTop: "4px", fontWeight: "normal" }}>
              {L("BUDGET_ADJ_REQ_SUBTITLE_PENDING")}
            </div>
          </div>
        }
        closeIcon={<CloseOutlined />}
        footer={null}
        destroyOnClose
        style={{ top: 20 }}
      >
        <Form form={form} layout="vertical" onFinish={handleOk}>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                label={L("BUDGET_MODAL_TOWNSHIP")}
                name="townshipId"
                rules={[required(L("BUDGET_ADJ_REQ_TOWNSHIP_ERR"))]}
              >
                <Select
                  placeholder={L("BUDGET_ADJ_REQ_TOWNSHIP_PLACEHOLDER")}
                  showSearch
                  filterOption={filterOptions}
                  disabled={!!townshipId}
                  onChange={(val) => {
                    setSelectedTownshipId(val)
                    setSelectedPhaseId(undefined)
                    form.setFieldValue("phaseId", undefined)
                    setCurrentBudget(0)
                    form.setFieldValue("currentBudget", undefined)
                  }}
                >
                  {(budgetStore.listTownship ?? []).map((t) => (
                    <Select.Option key={t.id} value={t.id}>
                      {t.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {initialType === AdjustmentTypeEnum.Phase && (
              <Col span={24}>
                <Form.Item
                  label={L("BUDGET_DETAIL_PHASE")}
                  name="phaseId"
                  rules={[required(L("BUDGET_ADJ_REQ_PHASE_ERR"))]}
                >
                  <Select
                    placeholder={L("BUDGET_ADJ_REQ_PHASE_PLACEHOLDER")}
                    disabled={!selectedTownshipId}
                    showSearch
                    filterOption={filterOptions}
                    onChange={(val) => {
                      setSelectedPhaseId(val)
                    }}
                  >
                    {(budgetStore?.phases?.items ?? []).map((p) => (
                      <Select.Option key={p.id} value={p.id}>
                        {p.phaseName}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
            )}
          </Row>

          <Form.Item label={L("BUDGET_ADJ_REQ_CURRENT")} name="currentBudget">
            <Input disabled placeholder="--" />
          </Form.Item>

          <Form.Item
            label={L("BUDGET_ADJ_REQ_NEW")}
            name="newValue"
            rules={[
              required(L("BUDGET_ADJ_REQ_NEW_ERR")),
              amountPositive(L("BUDGET_ADJ_REQ_NEW_MIN_ERR")),
              decimal18_4(),
            ]}
            extra={<span style={{ fontSize: "11px", color: "#8c8c8c" }}>{L("BUDGET_MODAL_BUDGET_HINT")}</span>}
          >
            <BudgetInputNumber
              placeholder={L("BUDGET_ADJ_REQ_NEW_PLACEHOLDER_NEW")}
              onChange={(val) => setProposedBudget(val ? Number(val) : 0)}
            />
          </Form.Item>

          {/* Real-time calculated Difference info */}
          <div style={{ marginBottom: 8 }}>
            <div style={{ fontSize: "14px", fontWeight: "bold", color: "#262626", marginBottom: "8px" }}>
              {L("BUDGET_ADJ_REQ_DIFF_LABEL")}
            </div>
            <div style={{ fontSize: "14px", fontWeight: "bold" }}>
              {proposedBudget > 0 && selectedTownshipId ? (
                <span className={`diff-value ${isZero ? "zero" : isIncrease ? "positive" : "negative"}`}>
                  {isZero ? "0 VNĐ" : isIncrease ? `+${diffAmount.toLocaleString("vi-VN")} VNĐ` : `${diffAmount.toLocaleString("vi-VN")} VNĐ`}
                </span>
              ) : (
                <span style={{ color: "#bfbfbf" }}>—</span>
              )}
            </div>
          </div>

          <Form.Item
            label={L("BUDGET_ADJ_REQ_REASON_LABEL")}
            name="reason"
            rules={[
              required(L("BUDGET_ADJ_REQ_REASON_ERR")),
              reasonMax500(),
            ]}
            extra={<span style={{ fontSize: "11px", color: "#8c8c8c" }}>{L("BUDGET_ADJ_REQ_REASON_MAX_NEW")}</span>}
          >
            <Input.TextArea rows={3} placeholder={L("BUDGET_ADJ_REQ_REASON_PLACEHOLDER_NEW")} />
          </Form.Item>

          <div className="budget-footer-actions" >
            <Button className="btn-budget-secondary" onClick={onCancel} disabled={submitting}>
              {L("BTN_CANCEL")}
            </Button>
            <Button className="btn-budget-primary" htmlType="submit" loading={submitting} disabled={submitting}>
              {L("BUDGET_ADJ_REQ_BTN_SUBMIT")}
            </Button>
          </div>
        </Form>
      </Modal>
    )
  })
)

export default withRouter(ModalRequestAdjustment)
