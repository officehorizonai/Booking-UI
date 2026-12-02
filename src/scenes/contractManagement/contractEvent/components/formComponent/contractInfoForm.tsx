import React from "react"
import { Card, Col, Form, Input, Row } from "antd"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import _ from "lodash"
import rules from "@utils/validation"
import FormInput from "@components/FormItem/FormInput"
import FormNumber from "@components/FormItem/FormNumber"
type Props = {
  contractDetail?: any
}

const ContractInfoForm = ({ contractDetail, ...props }: Props) => {
  return (
    <>
      <Card className="card-detail">
        <Row gutter={[16, 0]}>
          {/* 1 */}
          <Col sm={{ span: 8 }}>
            <FormInput
              label={L("CONTRACT_EVENT_CONTRACT_CODE")}
              name={["contract", "code"]}
              rules={rules.unRequired}
              disabled
            />
          </Col>
          <Col sm={{ span: 8 }}>
            <FormInput
              label={L("CONTRACT_EVENT_LIST_CONTRACT_TYPE")}
              name={["contract", "contractType", "code"]}
              rules={rules.unRequired}
              disabled
            />
          </Col>
          <Col sm={{ span: 8 }}>
            <Form.Item label={L("CONTRACT_EVENT_PRIMARY_CLIENT")} shouldUpdate>
              {({ getFieldValue }) => {
                const customers =
                  getFieldValue(["contract", "contractCustomers"]) || []
                const primaryCustomer =
                  customers?.filter((item) => item.isInContract)[0]?.customer
                    ?.fullName || ""
                return <Input value={primaryCustomer} disabled />
              }}
            </Form.Item>
          </Col>
          {/* 2 */}
          <Col sm={{ span: 8 }}>
            <FormInput
              label={L("CONTRACT_EVENT_UNIT_CODE")}
              name={["contract", "unit", "unitName"]}
              rules={rules.unRequired}
              disabled
            />
          </Col>
          <Col sm={{ span: 8 }}>
            <FormInput
              label={L("CONTRACT_EVENT_PROJECT")}
              name={["contract", "unit", "project", "projectName"]}
              rules={rules.unRequired}
              disabled
            />
          </Col>
          <Col sm={{ span: 8 }}>
            <FormNumber
              label={L("CONTRACT_EVENT_DEPOSIT_AMOUNT")}
              name={["contract", "depositAmount"]}
              rule={rules.unRequired}
              disabled
            />
          </Col>
          {/* 3 */}
          <Col sm={{ span: 8 }}>
            <FormNumber
              label={L("CONTRACT_EVENT_ORIGIN_AMOUNT")}
              name={["contract", "unit", "price"]}
              rule={rules.unRequired}
              disabled
            />
          </Col>
          <Col sm={{ span: 8 }}>
            <FormNumber
              label={L("CONTRACT_EVENT_FINALLY_AMOUNT")}
              name={["contract", "totalAmount"]}
              rule={rules.unRequired}
              disabled
            />
          </Col>
          <Col sm={{ span: 8 }}>
            <FormNumber
              label={L("CONTRACT_EVENT_PROMOTION_AMOUNT")}
              name={["contract", "discountAmount"]}
              rule={rules.unRequired}
              disabled
            />
          </Col>
        </Row>
      </Card>
    </>
  )
}

export default withRouter(ContractInfoForm)
