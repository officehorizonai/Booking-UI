import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
import { Col, Form, Input, Modal, Row } from "antd"
import React, { useEffect } from "react"

interface ConfirmReasonProps {
  title: string
  confirmMessage: string
  visible: boolean
  onCancel: (visible) => void
  onOk: (val) => void
  reasonRequired?: boolean
}

const ConfirmReason: React.FC<ConfirmReasonProps> = ({
  title,
  confirmMessage,
  visible,
  onCancel,
  onOk,
  reasonRequired = true,
}) => {
  const [form] = Form.useForm()

  useEffect(() => {
    if (visible) {
      form.setFieldsValue({ reason: "" })
    }
  }, [visible])

  const handleCancel = () => {
    onCancel(false)
  }
  const handleAgree = () => {
    form.validateFields().then(async () => {
      const dataForm = form.getFieldsValue() || {}
      onOk(dataForm.reason)
    })
  }
  return (
    <Modal
      title={L(title)}
      visible={visible}
      onOk={handleAgree}
      onCancel={handleCancel}
      okText={L("BTN_ACTION")}
      cancelText={L("BTN_CANCEL")}
    >
      <Form
        layout="vertical"
        form={form}
        validateMessages={validateMessages}
        size="large"
      >
        <Row gutter={16}>
          <Col sm={{ span: 24 }}>
            <Form.Item
              label={L(confirmMessage)}
              name="reason"
              rules={[{ required: reasonRequired }]}
            >
              <Input.TextArea rows={3} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  )
}

export default ConfirmReason
