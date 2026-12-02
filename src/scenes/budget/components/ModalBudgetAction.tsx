import { CheckOutlined, CloseOutlined } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import { Button, Form, Input, Modal } from "antd"
import React, { useEffect, useState } from "react"
import { required, reasonMax500 } from "@scenes/budget/budgetRules"

export type BudgetActionType = "approve" | "reject" | "active" | "close" | "delete"

export type ModalBudgetActionProps = {
  open: boolean
  actionType: BudgetActionType
  onCancel: () => void
  onConfirm: (reason: string) => Promise<void>
  recordName?: string
}

const ModalBudgetAction: React.FC<ModalBudgetActionProps> = ({
  open,
  actionType,
  onCancel,
  onConfirm,
  recordName,
}) => {
  const [form] = Form.useForm()
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open) {
      form.resetFields()
    }
  }, [open, form])

  const isGreen = actionType === "approve" || actionType === "active"
  const isMandatory = actionType === "reject"

  const getModalTitle = () => {
    switch (actionType) {
      case "approve":
        return L("DETAIL_APPROVE_TITLE")
      case "active":
        return L("DETAIL_ACTIVE_TITLE")
      case "reject":
        return L("DETAIL_REJECT_TITLE")
      case "close":
        return L("DETAIL_CLOSE_TITLE")
      case "delete":
        return L("DETAIL_DELETE_TITLE")
      default:
        return ""
    }
  }

  const getLabel = () => {
    switch (actionType) {
      case "approve":
        return L("BUDGET_ADJ_CONFIRM_APPROVE_NOTE_LABEL")
      case "active":
        return L("BUDGET_ADJ_CONFIRM_ACTIVE_NOTE_LABEL")
      case "reject":
        return L("BUDGET_ADJ_CONFIRM_REJECT_REASON_LABEL")
      case "close":
        return L("BUDGET_ADJ_CONFIRM_CLOSE_NOTE_LABEL")
      default:
        return ""
    }
  }

  const getPlaceholder = () => {
    switch (actionType) {
      case "approve":
        return L("BUDGET_ADJ_CONFIRM_APPROVE_NOTE_PLACEHOLDER")
      case "active":
        return L("BUDGET_ADJ_CONFIRM_ACTIVE_NOTE_PLACEHOLDER")
      case "reject":
        return L("BUDGET_ADJ_CONFIRM_REJECT_REASON_PLACEHOLDER")
      case "close":
        return L("BUDGET_ADJ_CONFIRM_CLOSE_NOTE_PLACEHOLDER")
      default:
        return ""
    }
  }

  const getBtnText = () => {
    switch (actionType) {
      case "approve":
        return L("BUDGET_ADJ_CONFIRM_BTN_APPROVE")
      case "active":
        return L("CONFIRM_BTN_ACTIVE")
      case "reject":
        return L("BUDGET_ADJ_CONFIRM_BTN_REJECT")
      case "close":
        return L("BUDGET_ADJ_CONFIRM_BTN_CLOSE")
      case "delete":
        return L("BTN_CONFIRM_DELETE")
      default:
        return ""
    }
  }

  const handleFinish = async (values: any) => {
    setSubmitting(true)
    try {
      await onConfirm(values.comment || "")
      form.resetFields()
    } catch (err) {
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = () => {
    if (!submitting) {
      form.resetFields()
      onCancel()
    }
  }

  return (
    <Modal
      width={650}
      style={{ top: 120 }}
      open={open}
      onCancel={handleCancel}
      className="budget-detail-modal"
      closeIcon={<CloseOutlined />}
      footer={null}
      destroyOnClose
      maskClosable={false}
      title={getModalTitle()}
    >
      <div>
        <Form form={form} layout="vertical" onFinish={handleFinish}>
          {["approve", "reject"].includes(actionType) && (
            <Form.Item
              name="comment"
              label={<span>{getLabel()}</span>}
              rules={
                isMandatory
                  ? [required(), reasonMax500(L("BUDGET_ADJ_DETAIL_REJECT_REASON_MAX"))]
                  : []
              }
            >
              <Input.TextArea
                rows={4}
                placeholder={getPlaceholder()}
                disabled={submitting}
              />
            </Form.Item>
          )}
          {actionType === "close" && (
            <div style={{ color: "#a8071a", fontWeight: 600, fontSize: 16 }}>
              {L("BUDGET_DETAIL_CLOSE_NOTE")} &quot;{recordName}&quot;
            </div>
          )}
          {actionType === "active" && (
            <div style={{ color: "#237804", fontWeight: 600, fontSize: 16 }}>
              {L("BUDGET_DETAIL_ACTIVE_NOTE")} &quot;{recordName}&quot;
            </div>
          )}
          {actionType === "delete" && (
            <div style={{ color: "#a8071a", fontWeight: 600, fontSize: 16 }}>
              {L("BUDGET_DETAIL_DELETE_NOTE_{0}", recordName)}
            </div>
          )}
          <div className="budget-footer-actions">
            <Button
              className="btn-budget-secondary"
              onClick={handleCancel}
              disabled={submitting}
            >
              {L("BTN_CANCEL")}
            </Button>
            {isGreen ? (
              <Button
                className="btn-budget-green"
                icon={actionType === "approve" ? <CheckOutlined /> : undefined}
                htmlType="submit"
                loading={submitting}
                disabled={submitting}
              >
                {getBtnText()}
              </Button>
            ) : (
              <Button
                className="btn-budget-red"
                htmlType="submit"
                loading={submitting}
                disabled={submitting}
              >
                {getBtnText()}
              </Button>
            )}
          </div>
        </Form>
      </div>
    </Modal>
  )
}

export default ModalBudgetAction
