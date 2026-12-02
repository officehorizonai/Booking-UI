import React from "react"
import withRouter from "@components/Layout/Router/withRouter"
import { Col, Form, Row } from "antd"
import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
import rules from "@utils/validation"
import FormInput from "@components/FormItem/FormInput"
import FormSelect from "@components/FormItem/FormSelect"
import Stores from "@stores/storeIdentifier"
import { inject, observer } from "mobx-react"
import AppDataStore from "@stores/appDataStore"
import { BorderOutlined, InfoCircleOutlined } from "@ant-design/icons"
import TabAgencyMasterMobile from "./TabAgencyMasterMobile"
import TabSalePolicyMobile from "./TabSalePolicyMobile"

interface IProps {
  isEdit: boolean
  detailData: any
  appDataStore: AppDataStore
  formRef: any
}

const CartInfoMobile = inject(Stores.AppDataStore)(
  observer(({ detailData, formRef, ...props }: IProps) => {
    const {
      appDataStore: { projects },
    } = props
    return (
      <Form
        layout="vertical"
        form={formRef}
        validateMessages={validateMessages}
      >
        <Row gutter={[8, 8]} className="p-2">
          <Col sm={{ span: 24, offset: 0 }}>
            <Row gutter={[8, 0]}>
              <Col span={24} className="mb-1 flex gap-1">
                <span
                  style={{
                    backgroundColor: "#EED9D9",
                    padding: "2px 6px",
                    borderRadius: 8,
                  }}
                >
                  <InfoCircleOutlined className="text-primary" />
                </span>
                <span className="text-primary text-semi-bold">
                  {L("CART_DETAIL_CART_INFO")}
                </span>
              </Col>
              <Col sm={{ span: 6, offset: 0 }}>
                <FormInput
                  label={L("CART_DETAIL_CART_CODE")}
                  name="code"
                  rules={rules.resetCode}
                />
              </Col>
              <Col sm={{ span: 6, offset: 0 }}>
                <FormInput
                  label={L("CART_DETAIL_CART_NAME")}
                  name="name"
                  rules={[...rules.normalTextX2, ...rules.required]}
                />
              </Col>
              <Col sm={{ span: 6, offset: 0 }}>
                <FormSelect
                  label={L("CART_DETAIL_CART_PROJECT")}
                  name="projectId"
                  rule={[...rules.required]}
                  options={projects}
                />
              </Col>

              {/* SÀN */}
              <Col span={24} className="mt-2 flex gap-1">
                <span
                  style={{
                    backgroundColor: "#EED9D9",
                    padding: "2px 6px",
                    borderRadius: 8,
                  }}
                >
                  <BorderOutlined className="text-primary" />
                </span>
                <span className="text-primary text-semi-bold">
                  {L("PROJECT_BOOKING_AGENCY_MASTER")}
                </span>
              </Col>
              <Col span={24}>
                <TabAgencyMasterMobile cartId={detailData?.id} isEdit={true} />
              </Col>

              {/* CSBH */}
              <Col span={24} className="mt-2 flex gap-1">
                <span
                  style={{
                    backgroundColor: "#EED9D9",
                    padding: "2px 6px",
                    borderRadius: 8,
                  }}
                >
                  <BorderOutlined className="text-primary" />
                </span>
                <span className="text-primary text-semi-bold">
                  {L("SALE_POLICY_DETAIL_PANEL_SALE_POLICY")}
                </span>
              </Col>
              <Col span={24}>
                <TabSalePolicyMobile
                  values={detailData?.salesPolicies}
                  projectId={detailData?.projectId}
                  isEdit={true}
                />
              </Col>
            </Row>
          </Col>
        </Row>
      </Form>
    )
  })
)

export default withRouter(CartInfoMobile)
