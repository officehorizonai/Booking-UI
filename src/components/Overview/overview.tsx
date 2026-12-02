import React from "react"
import withRouter from "@components/Layout/Router/withRouter"
import Col from "antd/lib/col"
import Row from "antd/lib/row"
import _ from "lodash"
import AppDataStore from "@stores/appDataStore"
import Stores from "@stores/storeIdentifier"
import { inject, observer } from "mobx-react"
import { AppComponentListBase } from "@components/AppComponentBase"
import "./ovv.less"
import { UserOutlined } from "@ant-design/icons"
type Props = {
  handleSearch: (filters) => void
  appDataStore: AppDataStore
}
type States = { filters: any }
@inject(Stores.AppDataStore)
@observer
class OverView extends AppComponentListBase<Props, States> {
  constructor(props: Props) {
    super(props)
  }
  render() {
    return (
      <>
        <Row gutter={[68, 8]} className="ovv-card">
          <Col sm={{ span: 6, offset: 0 }}>
            <div className="flex space-between center-items card-item">
              <div className="flex column">
                <span className="number">24</span>
                <span>Client</span>
              </div>
              <div className="icon">
                <UserOutlined />
              </div>
            </div>
          </Col>
          <Col sm={{ span: 6, offset: 0 }}>
            {" "}
            <div className="flex space-between center-items card-item">
              <div className="flex column">
                <span className="number">165</span>
                <span>Ivoices</span>
              </div>
              <div className="icon">
                <UserOutlined />
              </div>
            </div>
          </Col>
          <Col sm={{ span: 6, offset: 0 }}>
            {" "}
            <div className="flex space-between center-items card-item">
              <div className="flex column">
                <span className="number">$.246k</span>
                <span>Paid</span>
              </div>
              <div className="icon">
                <UserOutlined />
              </div>
            </div>
          </Col>
          <Col sm={{ span: 6, offset: 0 }}>
            {" "}
            <div className="flex space-between center-items card-item">
              <div className="flex column">
                <span className="number">$875</span>
                <span>Unpaid</span>
              </div>
              <div className="icon">
                <UserOutlined />
              </div>
            </div>
          </Col>
        </Row>
      </>
    )
  }
}

export default withRouter(OverView)
