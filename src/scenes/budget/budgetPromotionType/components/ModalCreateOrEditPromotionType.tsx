import { L } from "@lib/abpUtility"
import { maxLength, required } from "@scenes/budget/budgetRules"
import { Button, Col, Form, Input, Modal, Row, Switch } from "antd"
import { observer } from "mobx-react"
import { useEffect, useState } from "react"
import "../../budget.less"

type Props = {
  visible: boolean
  onCancel: () => void
  onSave: (values: any) => void
  editData?: any
  loading?: boolean
}

const ModalCreateOrEditPromotionType = observer(
  ({ visible, onCancel, onSave, editData, loading }: Props) => {
    const [form] = Form.useForm()
    const [submitting, setSubmitting] = useState(false)
    const isEdit = !!editData

    useEffect(() => {
      if (visible) {
        form.resetFields()
        if (isEdit) {
          form.setFieldsValue({
            name: editData.name,
            isVerify: editData.isVerify ?? false,
          })
        } else {
          form.setFieldsValue({
            name: "",
            isVerify: false,
          })
        }
      }
    }, [visible, editData])

    const handleOk = async () => {
      setSubmitting(true)
      try {
        const values = await form.validateFields()
        await onSave(values)
      } catch (error) {
        console.error("Form validation failed:", error)
      } finally {
        setSubmitting(false)
      }
    }

    return (
      <Modal
        open={visible}
        maskClosable={false}
        title={
          isEdit ? (
            <span style={{ fontWeight: 700 }}>
              {L("BUDGET_PROMOTION_TYPE_MODAL_EDIT_TITLE")}
            </span>
          ) : (
            <span style={{ fontWeight: 700 }}>
              {L("BUDGET_PROMOTION_TYPE_MODAL_CREATE_TITLE")}
            </span>
          )
        }
        onCancel={onCancel}
        destroyOnClose
        className="budget-detail-modal"
        width={720}
        footer={null}
      >
        <Form form={form} layout="vertical" name="budget_promotion_type_form">
          <Row gutter={[16, 0]}>
            <Col span={24}>
              <Form.Item
                name="name"
                label={L("BUDGET_PROMOTION_TYPE_MODAL_DISPLAY_NAME")}
                rules={[required(), maxLength(200)]}
              >
                <Input
                  placeholder={L(
                    "BUDGET_PROMOTION_TYPE_MODAL_DISPLAY_NAME_PLACEHOLDER"
                  )}
                />
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item
                name="isVerify"
                label={L("COL_IS_VERIFY")}
                valuePropName="checked"
              >
                <Switch
                  checkedChildren={L("_YES")}
                  unCheckedChildren={L("_NO")}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
        <div className="budget-footer-actions">
          <Button className="btn-budget-secondary" onClick={onCancel}>
            {L("BUDGET_DETAIL_CLOSE")}
          </Button>
          <Button
            className="btn-budget-primary"
            onClick={() => handleOk?.()}
            loading={loading || submitting}
            disabled={loading || submitting}
          >
            {L("BUDGET_TYPE_DEFINITIONS_MODAL_BTN_SAVE")}
          </Button>
        </div>
      </Modal>
    )
  }
)

export default ModalCreateOrEditPromotionType
