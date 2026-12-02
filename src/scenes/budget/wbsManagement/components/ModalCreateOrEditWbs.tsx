import { L } from "@lib/abpUtility"
import { Button, Form, Input, InputNumber, Modal, Row, Col } from "antd"
import { observer } from "mobx-react"
import React, { useEffect, useState } from "react"
import "../../budget.less"
import { required, maxLength, codeAlphanumericDot } from "@scenes/budget/budgetRules"

type Props = {
  visible: boolean
  onCancel: () => void
  onSave: (values: any) => void
  editData?: any
  loading?: boolean
}

const ModalCreateOrEditWbs = observer(({ visible, onCancel, onSave, editData, loading }: Props) => {
  const [form] = Form.useForm()
  const isEdit = !!editData
  // Local loading flag: covers the gap between the click and form.validateFields()
  // resolving, before the parent-supplied `loading` (store) flag turns on.
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (visible) {
      form.resetFields()
      if (isEdit) {
        form.setFieldsValue({
          code: editData.code,
          displayName: editData.displayName,
          sortOrder: editData.sortOrder ?? 0,
          description: editData.description ?? "",
        })
      } else {
        form.setFieldsValue({
          code: "",
          displayName: "",
          sortOrder: undefined,
          description: "",
        })
      }
    }
  }, [visible, editData])

  const handleOk = async () => {
    setSubmitting(true)
    try {
      const values = await form.validateFields()
      onSave(values)
    } catch (error) {
      console.error("Form validation failed:", error)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={visible}
      title={
        isEdit ? (
          <span style={{ fontWeight: 700 }}>
            {L("BUDGET_WBS_MANAGEMENT_MODAL_EDIT_TITLE")}
          </span>
        ) : (
          <span style={{ fontWeight: 700 }}>
            {L("BUDGET_WBS_MANAGEMENT_MODAL_CREATE_TITLE")}
          </span>
        )
      }
      maskClosable={false}
      onCancel={onCancel}
      destroyOnClose
      className="budget-detail-modal"
      width={720}
      footer={null}
    >
      <Form
        form={form}
        layout="vertical"
        name="wbs_definition_form"
      >
        <Row gutter={24}>
          {/* Left Column */}
          <Col span={12}>
            <Form.Item
              name="code"
              label={
                <span>
                  {L("BUDGET_WBS_MANAGEMENT_MODAL_CODE")} <span style={{ color: "#ff4d4f" }}>*</span>
                </span>
              }
              rules={[
                required(L("BUDGET_WBS_MANAGEMENT_MODAL_CODE_REQUIRED")),
                codeAlphanumericDot(L("BUDGET_TYPE_DEFINITIONS_MODAL_CODE_PATTERN_ERR")),
                maxLength(50),
              ]}
            >
              <Input
                disabled={isEdit}
                placeholder={L("BUDGET_WBS_MANAGEMENT_MODAL_CODE_PLACEHOLDER")}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="displayName"
              label={L("BUDGET_WBS_MANAGEMENT_MODAL_DISPLAY_NAME")}
              rules={[
                required(L("BUDGET_WBS_MANAGEMENT_MODAL_DISPLAY_NAME_REQUIRED")),
                maxLength(50),
              ]}
            >
              <Input
                placeholder={L("BUDGET_WBS_MANAGEMENT_MODAL_DISPLAY_NAME_PLACEHOLDER")}
              />
            </Form.Item>
            <div style={{ color: "#8c8c8c", fontSize: "11px", marginTop: "-8px" }}>
              {L("BUDGET_TYPE_DEFINITIONS_MODAL_CODE_DESC")}
            </div>
          </Col>
          <Col span={12}>
            <Form.Item
              name="sortOrder"
              label={
                <span>
                  {L("BUDGET_WBS_MANAGEMENT_MODAL_SORT_ORDER")} <span style={{ color: "#ff4d4f" }}>*</span>
                </span>
              }
              rules={[required(L("BUDGET_WBS_MANAGEMENT_MODAL_SORT_ORDER_REQUIRED"))]}
            >
              <InputNumber
                min={0}
                style={{ width: "100%" }}
                precision={0}
                placeholder={L("BUDGET_WBS_MANAGEMENT_MODAL_SORT_ORDER_PLACEHOLDER")}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="description"
              label={L("BUDGET_WBS_MANAGEMENT_MODAL_DESCRIPTION")}
              rules={[maxLength(200)]}
            >
              <Input.TextArea
                rows={4}
                placeholder={L("BUDGET_WBS_MANAGEMENT_MODAL_DESCRIPTION_PLACEHOLDER")}
              />
            </Form.Item>
            <div style={{ color: "#8c8c8c", fontSize: "11px", marginTop: "-8px" }}>
              {L("BUDGET_TYPE_DEFINITIONS_MODAL_DISPLAY_NAME_DESC")}
            </div>
          </Col>
        </Row>
      </Form>
      <div className="budget-footer-actions">
        <Button className="btn-budget-secondary" onClick={onCancel}>
          {L("BUDGET_DETAIL_CLOSE")}
        </Button>
        <Button
          className="btn-budget-primary"
          onClick={handleOk}
          loading={loading || submitting}
          disabled={loading || submitting}
        >
          {L("BUDGET_TYPE_DEFINITIONS_MODAL_BTN_SAVE")}
        </Button>
      </div>
    </Modal>
  )
})

export default ModalCreateOrEditWbs
