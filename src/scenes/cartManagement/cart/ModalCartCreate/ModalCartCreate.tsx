import React from "react"
import { inject, observer } from "mobx-react"
import withRouter from "@components/Layout/Router/withRouter"
import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { Button, Col, Form, Modal, Radio, Row } from "antd"
import { L } from "@lib/abpUtility"
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  LeftCircleOutlined,
} from "@ant-design/icons"
import AppConsts from "@lib/appconst"
import { validateMessages } from "@lib/validation"
import FormInput from "@components/FormItem/FormInput"
import rules from "@utils/validation"
import CartStore from "@stores/cart/cartStore"
import AppDataStore from "@stores/appDataStore"
import FormSelect from "@components/FormItem/FormSelect"
const { formHorizontalLayout24, formHorizontalLayout242 } = AppConsts

type Props = {
  visible: boolean
  onCancel: () => void
  cartStore: CartStore
  appDataStore: AppDataStore
}

const ModalCartCreate = inject(
  Stores.CartStore,
  Stores.AppDataStore
)(
  observer(({ visible, onCancel, ...props }: Props) => {
    const [formRef] = Form.useForm()

    const handleSave = async () => {
      await formRef.validateFields()
      const values = formRef.getFieldsValue()

      await props.cartStore.create({
        ...values,
        isActive: true,
      })

      handleClose()
    }

    const handleClose = () => {
      formRef?.resetFields()

      onCancel()
    }

    const { projects } = props.appDataStore

    return (
      <>
        <Modal
          width={"40%"}
          open={visible}
          cancelText={<LeftCircleOutlined />}
          closeIcon={false}
          footer={
            <div className="d-flex justify-content-end">
              <Button
                icon={<CloseCircleOutlined />}
                onClick={handleClose}
                className="mr-1 bg-close text-white"
              >
                {L("MODAL_CART_CLOSE")}
              </Button>
              <Button
                className="bg-primary"
                icon={<CheckCircleOutlined />}
                onClick={handleSave}
                type="primary"
              >
                {L("MODAL_CART_SAVE")}
              </Button>
            </div>
          }
          closable={false}
        >
          <Form
            form={formRef}
            layout="horizontal"
            validateMessages={validateMessages}
            {...formHorizontalLayout24}
          >
            <Row gutter={[8, 8]}>
              <Col sm={{ span: 24, offset: 0 }} style={{ marginBottom: 20 }}>
                <span
                  style={{
                    fontSize: 15,
                    color: "#961212",
                    fontWeight: 600,
                  }}
                >
                  {L("CART_DETAIL_CREATA")}
                </span>
              </Col>
              <Col sm={{ span: 24, offset: 0 }}>
                <FormInput
                  label={L("CART_DETAIL_CART_CODE")}
                  name="code"
                  rules={rules.resetCode}
                  {...formHorizontalLayout242}
                />
              </Col>
              <Col sm={{ span: 24, offset: 0 }}>
                <FormInput
                  label={L("CART_DETAIL_CART_NAME")}
                  name="name"
                  rules={[...rules.displayName, ...rules.required]}
                  {...formHorizontalLayout242}
                />
              </Col>
              <Col sm={{ span: 24 }}>
                <FormSelect
                  rule={rules.required}
                  options={projects}
                  label={L("CART_DETAIL_PROJECT")}
                  name="projectId"
                  {...formHorizontalLayout242}
                />
              </Col>
              <Col sm={{ span: 24, offset: 0 }}>
                <Form.Item
                  label={L("CART_DETAIL_IS_COMMON_CART")}
                  {...formHorizontalLayout242}
                  className="mb-0"
                  name="isCommonCart"
                  rules={rules.required}
                >
                  <Radio.Group buttonStyle="solid">
                    <Row gutter={[8, 8]} className="w-100">
                      <Col span={12}>
                        <Radio value={true}>
                          {L("CART_DETAIL_COMMON_CART")}
                        </Radio>
                      </Col>
                      <Col span={12}>
                        <Radio value={false}>
                          {L("CART_DETAIL_PRIVATE_CART")}
                        </Radio>
                      </Col>
                    </Row>
                  </Radio.Group>
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Modal>
      </>
    )
  })
)

export default withRouter(ModalCartCreate)
