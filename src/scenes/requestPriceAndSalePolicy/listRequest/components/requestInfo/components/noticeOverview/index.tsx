import * as React from "react"
import withRouter from "@components/Layout/Router/withRouter"
import _ from "lodash"
import { Col, Row } from "antd"
import OverviewCard from "./overviewCard"
import { L } from "@lib/abpUtility"

export interface IProps {
  data: any
}

const NoticeOverview: React.FC<IProps> = ({ data, ...props }) => {
  return (
    <>
      <Row gutter={[8, 0]}>
        <Col sm={{ span: 4, offset: 0 }}>
          <OverviewCard
            title={L("OVERVIEW_TOTAL_UNIT")}
            value={data?.totalUnits}
            color="#1e854b"
          />
        </Col>
        <Col sm={{ span: 6, offset: 0 }}>
          <OverviewCard
            title={L("OVERVIEW_TOTAL_AMOUNT")}
            value={data?.totalAmount}
            color="#681FAD"
          />
        </Col>
        <Col sm={{ span: 3, offset: 0 }}>
          <OverviewCard
            title={L("OVERVIEW_TOTAL_GFA")}
            value={data?.totalGFA}
            color="#C8660E"
          />
        </Col>
        <Col sm={{ span: 4, offset: 0 }}>
          <OverviewCard
            title={L("OVERVIEW_TOTAL_AMOUNT_GFA")}
            value={data?.totalAmountGFA}
            color="#C8660E"
          />
        </Col>
        <Col sm={{ span: 3, offset: 0 }}>
          <OverviewCard
            title={L("OVERVIEW_TOTAL_NFA")}
            value={data?.totalNFA}
            color="#C8660E"
          />
        </Col>
        <Col sm={{ span: 4, offset: 0 }}>
          <OverviewCard
            title={L("OVERVIEW_TOTAL_AMOUNT_NFA")}
            value={data?.totalAmountNFA}
            color="#C8660E"
          />
        </Col>
      </Row>
    </>
  )
}

export default withRouter(NoticeOverview)
