import { L } from "@lib/abpUtility"
import { Button, Form, Input, InputNumber, Modal, Row, Col } from "antd"
import { observer } from "mobx-react"
import React, { useEffect, useState } from "react"
import "../../budget.less"
import { required, maxLength, codeAlphanumericUnderscore } from "@scenes/budget/budgetRules"

type Props = {
  visible: boolean
  onCancel: () => void
  onSave: (values: any) => void
  editData?: any
  loading?: boolean
}

const ModalCreateOrEditBudgetType = observer(({ visible, onCancel, onSave, editData, loading }: Props) => {
  const [form] = Form.useForm()
  const isEdit = !!editData
  // Local flag so the Save button shows loading immediately on click,
  // even during the (async) form.validateFields() step, before onSave/
  // the store's own loading flag ever kicks in.
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (visible) {
      form.resetFields()
      if (isEdit) {
        form.setFieldsValue({
          code: editData.code,
          displayName: editData.displayName,
          sortOrder: editData.sortOrder ?? 0,
        })
      } else {
        form.setFieldsValue({
          code: "",
          displayName: "",
          sortOrder: undefined,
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
          <span style={{ fontWeight: 700 }}>{L("BUDGET_TYPE_DEFINITIONS_MODAL_EDIT_TITLE")}</span>
        ) : (
          <span style={{ fontWeight: 700 }}>{L("BUDGET_TYPE_DEFINITIONS_MODAL_CREATE_TITLE")}</span>
        )
      }
      onCancel={onCancel}
      destroyOnClose
      className="budget-detail-modal"
      width={720}
      maskClosable={false}
      footer={null}
    >
      <Form
        form={form}
        layout="vertical"
        name="budget_type_definition_form"
      >
        <Row gutter={[16, 0]}>
          <Col span={24}>
            <Form.Item
              name="displayName"
              label={L("BUDGET_TYPE_DEFINITIONS_MODAL_DISPLAY_NAME")}
              rules={[
                required(L("BUDGET_TYPE_DEFINITIONS_MODAL_DISPLAY_NAME_REQUIRED")),
                maxLength(200),
              ]}
              extra={<div style={{ color: "#8c8c8c", fontSize: "11px" }}>
                {L("BUDGET_TYPE_DEFINITIONS_MODAL_DISPLAY_NAME_DESC")}
              </div>}
            >
              <Input
                placeholder={L("BUDGET_TYPE_DEFINITIONS_MODAL_DISPLAY_NAME_PLACEHOLDER")}
              />
            </Form.Item>

          </Col>

          <Col span={12}>
            <Form.Item
              name="code"
              label={L("BUDGET_TYPE_DEFINITIONS_MODAL_CODE")}
              rules={[
                required(L("BUDGET_TYPE_DEFINITIONS_MODAL_CODE_REQUIRED")),
                codeAlphanumericUnderscore(),
                maxLength(50),
              ]}
              extra={<div style={{ color: "#8c8c8c", fontSize: "11px" }}>
                {L("BUDGET_TYPE_DEFINITIONS_MODAL_CODE_DESC")}
              </div>}
            >
              <Input
                disabled={isEdit}
                placeholder={L("BUDGET_TYPE_DEFINITIONS_MODAL_CODE_PLACEHOLDER")}
              />
            </Form.Item>


          </Col>

          <Col span={12}>
            <Form.Item
              name="sortOrder"
              label={L("BUDGET_TYPE_DEFINITIONS_MODAL_SORT_ORDER")}
              rules={[required(L("BUDGET_TYPE_DEFINITIONS_MODAL_SORT_ORDER_REQUIRED"))]}
            >
              <InputNumber
                min={0}
                className="w-100"
                precision={0}
                placeholder={L("BUDGET_TYPE_DEFINITIONS_MODAL_SORT_ORDER_PLACEHOLDER")}
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
      <div className="budget-footer-actions">
        <Button className="btn-budget-secondary" onClick={onCancel}  >
          {L("BUDGET_DETAIL_CLOSE")}
        </Button>
        <Button className="btn-budget-primary" onClick={() => handleOk?.()} loading={loading || submitting} disabled={loading || submitting}>
          {L("BUDGET_TYPE_DEFINITIONS_MODAL_BTN_SAVE")}
        </Button>
      </div>
    </Modal>
  )
})

export default ModalCreateOrEditBudgetType
