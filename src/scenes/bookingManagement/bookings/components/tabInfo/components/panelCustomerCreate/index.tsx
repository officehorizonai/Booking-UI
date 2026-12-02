import React from "react"

import { Col, Form, Row } from "antd"
// import companyService from "@services/clientManagement/companyService";
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"

import ListCustomersInfo from "./listCustomersInfo"
import AppConsts from "@lib/appconst"

const { formVerticalLayout } = AppConsts

interface IProps {
  disable: boolean
  listCurrentCustomers?: any[]
  key: any
}

const PanelAgencyMaster = inject(Stores.AppDataStore)(
  observer((props: IProps) => {
    return (
      <Row gutter={[8, 0]}>
        <Col sm={{ span: 24 }}>
          <Form.Item name={"createCustomers"} {...formVerticalLayout}>
            <ListCustomersInfo
              listCurrentCustomers={props.listCurrentCustomers}
              disable={props.disable}
            />
          </Form.Item>
        </Col>
      </Row>
    )
  })
)

export default withRouter(PanelAgencyMaster)
