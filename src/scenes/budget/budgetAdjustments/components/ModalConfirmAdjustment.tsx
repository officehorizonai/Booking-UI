import { CheckOutlined, CloseOutlined } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import { formatNumber } from "@lib/helper"
import { reasonMax500, required } from "@scenes/budget/budgetRules"
import { Button, Form, Input, Modal } from "antd"
import React, { useEffect, useState } from "react"

export interface ModalConfirmAdjustmentProps {
  visible: boolean
  onCancel: () => void
  data: any
  onConfirm: (comment: string) => Promise<void>
  type: "approve" | "reject"
}

const ModalConfirmAdjustment: React.FC<ModalConfirmAdjustmentProps> = ({
  visible,
  onCancel,
  data,
  onConfirm,
  type,
}) => {
  const [form] = Form.useForm()
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (visible) {
      form.resetFields()
    }
  }, [visible])

  if (!data) return null

  const isApprove = type === "approve"
  const diff = (data.newValue ?? 0) - (data.oldValue ?? 0)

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
      open={visible}
      onCancel={handleCancel}
      className="budget-detail-modal"
      closeIcon={<CloseOutlined />}
      footer={null}
      destroyOnClose
      title={
        isApprove
          ? L("BUDGET_ADJ_CONFIRM_APPROVE_TITLE")
          : L("BUDGET_ADJ_CONFIRM_REJECT_TITLE")
      }
      maskClosable={false}
    >
      <div>
        <div className="confirm-info-card">
          <div className="card-title">{L("BUDGET_ADJ_CONFIRM_INFO_TITLE")}</div>
          <div className="card-row">
            <span className="card-label">{L("BUDGET_ADJ_CODE")}:</span>
            <span className="card-value font-bold">
              {data.code || "--"}
            </span>
          </div>
          <div className="card-row">
            <span className="card-label">{L("BUDGET_ADJ_CONFIRM_TARGET")}</span>
            <span className="card-value font-bold">
              {data.targetName || data.townshipName || data.phaseName || "--"}
            </span>
          </div>
          <div className="card-row">
            <span className="card-label">
              {L("BUDGET_ADJ_CONFIRM_OLD_BUDGET")}
            </span>
            <span className="card-value font-bold">
              {formatNumber(data.oldValue ?? 0)} VNĐ
            </span>
          </div>
          <div className="card-row">
            <span className="card-label">
              {L("BUDGET_ADJ_CONFIRM_NEW_BUDGET")}
            </span>
            <span className="card-value font-bold green-text">
              {formatNumber(data.newValue ?? 0)} VNĐ
            </span>
          </div>
          <div className="card-row">
            <span className="card-label">{L("BUDGET_ADJ_CONFIRM_DIFF")}</span>
            <span
              className={`card-value font-bold ${diff >= 0 ? "green-text" : "red-text"
                }`}
            >
              {diff >= 0 ? "+" : ""}
              {formatNumber(diff)} VNĐ
            </span>
          </div>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          style={{ marginTop: "16px" }}
        >
          <Form.Item
            name="comment"
            label={
              <span>
                {isApprove
                  ? L("BUDGET_ADJ_CONFIRM_APPROVE_NOTE_LABEL")
                  : L("BUDGET_ADJ_CONFIRM_REJECT_REASON_LABEL")}
              </span>
            }
            rules={
              isApprove
                ? [reasonMax500()]
                : [
                  required(L("BUDGET_ADJ_DETAIL_REJECT_REASON_ERR")),
                  reasonMax500(),
                ]
            }
          >
            <Input.TextArea
              rows={3}
              placeholder={
                isApprove
                  ? L("BUDGET_ADJ_CONFIRM_APPROVE_NOTE_PLACEHOLDER")
                  : L("BUDGET_ADJ_CONFIRM_REJECT_REASON_PLACEHOLDER")
              }
              disabled={submitting}
            />
          </Form.Item>

          <div className="budget-footer-actions">
            <Button
              className="btn-budget-secondary"
              onClick={handleCancel}
              disabled={submitting}
            >
              {L("BTN_CANCEL")}
            </Button>
            {isApprove ? (
              <Button
                className="btn-budget-green"
                icon={<CheckOutlined />}
                htmlType="submit"
                loading={submitting}
                disabled={submitting}
              >
                {L("BUDGET_ADJ_CONFIRM_BTN_APPROVE")}
              </Button>
            ) : (
              <Button
                className="btn-budget-red"
                htmlType="submit"
                loading={submitting}
                disabled={submitting}
              >
                {L("BUDGET_ADJ_CONFIRM_BTN_REJECT")}
              </Button>
            )}
          </div>
        </Form>
      </div>
    </Modal>
  )
}

export default ModalConfirmAdjustment
