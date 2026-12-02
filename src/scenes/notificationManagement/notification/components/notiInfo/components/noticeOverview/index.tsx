import * as React from "react"
import withRouter from "@components/Layout/Router/withRouter"
import _ from "lodash"
import { Card, Col, Row, Typography } from "antd"
import OverviewCard from "./overviewCard"
import { L } from "@lib/abpUtility"
import { CommentOutlined, MailOutlined, UserOutlined } from "@ant-design/icons"
const { Text, Title } = Typography

export interface IProps {
  data: any
  noticeId: any
}

const NoticeOverview: React.FC<IProps> = ({ data, noticeId, ...props }) => {
  return (
    <>
      <Row gutter={[8, 0]}>
        <Col sm={{ span: 4, offset: 0 }}>
          <OverviewCard
            title={L("TOTAL_CONTRACT")}
            value={data?.contractCount}
            color="#1e854b"
          />
        </Col>
        <Col sm={{ span: 6, offset: 0 }}>
          <OverviewCard
            title={L("TOTAL_FEE_VALUE")}
            value={data?.totalPremiumValue}
            color="#681FAD"
          />
        </Col>
        <Col sm={{ span: 6, offset: 0 }}>
          <OverviewCard
            title={L("TOTAL_LATE_INTEREST")}
            value={data?.totalLateInterest}
            color="#C8660E"
          />
        </Col>
        <Col sm={{ span: 8, offset: 0 }}>
          <Card style={{ borderRadius: 0 }} className="ant-card">
            <div className="flex space-between center-items card-item">
              <div className="flex column">
                <Text type="secondary">
                  <UserOutlined style={{ color: "#961212" }} />{" "}
                  {L("TOTAL_CUSTOMER")}
                </Text>
                <Title level={3} style={{ margin: 0 }}>
                  {data?.customerCount}
                </Title>
              </div>
              <div className="flex column">
                <Text type="secondary">
                  <CommentOutlined style={{ color: "#961212" }} />{" "}
                  {L("VIA_SMS")}
                </Text>
                <Title level={3} style={{ margin: 0 }}>
                  {data?.notifications?.viaSMS}
                </Title>
              </div>
              <div className="flex column">
                <Text type="secondary">
                  <MailOutlined style={{ color: "#961212" }} /> {L("VIA_EMAIL")}
                </Text>
                <Title level={3} style={{ margin: 0 }}>
                  {data?.notifications?.viaEmail}
                </Title>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </>
  )
}

export default withRouter(NoticeOverview)
