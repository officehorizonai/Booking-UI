import React from "react"
import { inject, observer } from "mobx-react"
import withRouter from "@components/Layout/Router/withRouter"
import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { Col, Form, Radio, Row } from "antd"
import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
import FormInput from "@components/FormItem/FormInput"
import rules from "@utils/validation"
import CartStore from "@stores/cart/cartStore"
import AppDataStore from "@stores/appDataStore"
import FormSelect from "@components/FormItem/FormSelect"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { InfoCircleOutlined } from "@ant-design/icons"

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
        <CustomDrawer
          visible={visible}
          title={L("CART_DETAIL_CREATE")}
          onSave={handleSave}
          isEdit={true}
          onClose={handleClose}
        >
          <Form
            form={formRef}
            layout="vertical"
            validateMessages={validateMessages}
            className="bg-white p-2"
            size="large"
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 24, offset: 0 }} className="mb-2 flex gap-1">
                <span
                  style={{
                    backgroundColor: "#EED9D9",
                    padding: "2px 6px",
                    borderRadius: 8,
                  }}
                >
                  <InfoCircleOutlined className="text-primary" />
                </span>
                <span className="text-primary">
                  {L("CART_DETAIL_CART_INFO")}
                </span>
              </Col>
              <Col sm={{ span: 24, offset: 0 }}>
                <FormInput
                  label={L("CART_DETAIL_CART_CODE")}
                  name="code"
                  rules={rules.resetCode}
                />
              </Col>
              <Col sm={{ span: 24, offset: 0 }}>
                <FormInput
                  label={L("CART_DETAIL_CART_NAME")}
                  name="name"
                  rules={[...rules.displayName, ...rules.required]}
                />
              </Col>
              <Col sm={{ span: 24 }}>
                <FormSelect
                  rule={rules.required}
                  options={projects}
                  label={L("CART_DETAIL_PROJECT")}
                  name="projectId"
                />
              </Col>
              <Col sm={{ span: 24, offset: 0 }}>
                <Form.Item
                  label={L("CART_DETAIL_IS_COMMON_CART")}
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
        </CustomDrawer>
      </>
    )
  })
)

export default withRouter(ModalCartCreate)
