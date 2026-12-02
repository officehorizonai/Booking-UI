import React from "react"

import { Card, Col, Form, Row } from "antd"
import withRouter from "@components/Layout/Router/withRouter"
import ListCustomersInfo from "./listCustomersInfo"
import ListCardCustomer from "./listCardCustomer"
import { L } from "@lib/abpUtility"

interface IProps {
  disabled: boolean
  contractDetail?: any
  key: any
}

const TranferCusForm = (props: IProps) => {
  return (
    <Card className="card-detail">
      <Row gutter={[8, 0]}>
        <Col sm={{ span: 6 }}>
          <div className="color-primary text-semi-bold mb-3">
            {L("CONTRACT_EVENT_CURRENT_CUSTOMER")}
          </div>
          <ListCardCustomer value={props.contractDetail} />
        </Col>
        <Col sm={{ span: 18 }}>
          <Form.Item name={"customers"}>
            <ListCustomersInfo disabled={props.disabled} />
          </Form.Item>
        </Col>
      </Row>
    </Card>
  )
}

export default withRouter(TranferCusForm)
