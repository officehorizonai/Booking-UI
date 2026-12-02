import React, { useEffect, useRef, useState } from "react"
import { inject, observer } from "mobx-react"
import { Button, Col, Form, Modal, Radio, Row, Space } from "antd"
import { isGranted, L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { validateMessages } from "@lib/validation"
import PromotionProgramStore from "@stores/promotionProgram/promotionProgramStore"
import FormInput from "@components/FormItem/FormInput"
import AppConsts, { appPermissions } from "@lib/appconst"
import rules from "@utils/validation"
import TextArea from "antd/es/input/TextArea"
import FormNumber from "@components/FormItem/FormNumber"
import FormDatePicker from "@components/FormItem/FormDatePicker"
import { LeftCircleOutlined, SaveOutlined } from "@ant-design/icons"
const { formVerticalLayout } = AppConsts
type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  promotionProgramStore: PromotionProgramStore
}

const PromotionDetailModal = inject(Stores.PromotionProgramStore)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)
    const [discountType, setDiscountType] = useState<"percent" | "value">(
      "percent"
    )
    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      if (!id) {
        await props.promotionProgramStore.newDetail()
        formRef.current?.resetFields()
      } else {
        await props.promotionProgramStore.get(id)

        formRef.current?.setFieldsValue({
          ...props.promotionProgramStore.detailData,
        })

        if (props.promotionProgramStore.detailData?.amount) {
          setDiscountType("value")
        } else {
          setDiscountType("percent")
        }
      }
    }

    const handleSave = async () => {
      const formValues = await formRef.current?.validateFields()
      let res = formValues
      if (props.id) {
        res = { ...res, id: props.id }
      }
      if (discountType === "percent") {
        res = { ...res, amount: null }
      } else {
        res = { ...res, percentage: null }
      }
      await props.promotionProgramStore.createOrUpdate(res)
      await props.onOk()

      handleClose()
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
    }

    const { visible } = props
    const { detailData } = props.promotionProgramStore

    return (
      <Modal
        title={L(
          detailData?.name ? detailData?.name : "CREATE_PROMOTION_PROGRAM"
        )}
        width={"45%"}
        open={visible}
        onCancel={props.onCancel}
        footer={(_, { OkBtn, CancelBtn }) => (
          <div className="flex justify-content-end gap-1">
            <Button
              type="default"
              onClick={handleClose}
              icon={<LeftCircleOutlined />}
              className="mr-1"
            />
            {props?.id && isGranted(appPermissions.promotionProgram.update) && (
              <Button
                type="primary"
                onClick={handleSave}
                icon={<SaveOutlined />}
                className="mr-1"
              />
            )}
            {!props?.id &&
              isGranted(appPermissions.promotionProgram.create) && (
                <Button
                  type="primary"
                  onClick={handleSave}
                  icon={<SaveOutlined />}
                  className="mr-1"
                />
              )}
          </div>
        )}
      >
        <Form
          ref={formRef}
          layout="vertical"
          validateMessages={validateMessages}
          {...formVerticalLayout}
        >
          <Row gutter={16}>
            <Col sm={{ span: 24 }}>
              <FormInput
                name="name"
                rules={[...rules.required, ...rules.normalText]}
                label={L("PROMOTION_DETAIL_NAME")}
              />
            </Col>
            <Col sm={{ span: 12 }}>
              <FormDatePicker
                label={L("PROMOTION_DETAI_START_DATE")}
                name="startDate"
                rule={rules.required}
              />
            </Col>
            <Col sm={{ span: 12 }}>
              <FormDatePicker
                label={L("PROMOTION_DETAI_END_DATE")}
                name="endDate"
              />
            </Col>
            <Col
              sm={{ span: 24 }}
              style={{ display: "flex", flexDirection: "column" }}
            >
              <span
                className="mb-1"
                style={{
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "rgba(0, 0, 0, 0.65)",
                }}
              >
                {L("PROMOTION_DETAIL_DISCOUNT_TYPE")}
              </span>
              <Radio.Group
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value)}
              >
                <Space>
                  <Radio value="percent" style={{ marginBottom: 16 }}>
                    {L("PROMOTION_DETAIL_DISCOUNT_PERCENT")} :
                  </Radio>
                  <FormNumber
                    {...formVerticalLayout}
                    disabled={discountType !== "percent"}
                    placeholder="%"
                    name="percentage"
                  />

                  <Radio value="value" style={{ marginBottom: 16 }}>
                    {L("PROMOTION_DETAIL_DISCOUNT_VALUE")} :
                  </Radio>
                  <FormNumber
                    {...formVerticalLayout}
                    disabled={discountType !== "value"}
                    placeholder="VNĐ"
                    name="amount"
                  />
                </Space>
              </Radio.Group>
            </Col>
            <Col sm={{ span: 12 }}>
              <FormNumber
                {...formVerticalLayout}
                min={0}
                label={L("PROMOTION_DETAIL_MAXIMUM_DISCOUNT")}
                rule={rules.required}
                name="total"
              />
            </Col>
            <Col sm={{ span: 24 }}>
              <Form.Item
                label={L("PROMOTION_DETAIL_NOTE")}
                name="description"
                rules={rules.longText}
              >
                <TextArea />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    )
  })
)

export default withRouter(PromotionDetailModal)
