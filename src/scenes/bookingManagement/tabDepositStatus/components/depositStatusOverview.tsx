import * as React from "react"
import withRouter from "@components/Layout/Router/withRouter"
import _ from "lodash"
import { Col, Row } from "antd"
import { L } from "@lib/abpUtility"
import OverviewCard from "@components/Overview/OverviewCard"
import { ReactComponent as Dolar } from "@assets/icons/dolar.svg"
import { IconCustom } from "@components/Icon"
import { AppstoreOutlined } from "@ant-design/icons"

export interface IProps {
  data: any
}

const BokingReservationOverview: React.FC<IProps> = ({ data, ...props }) => {
  return (
    <>
      <Row gutter={[8, 8]} justify="space-between">
        <Col flex="1">
          <OverviewCard
            title={L("BOOKING_RESERVATION_OVV_TOTAL_AMOUNT")}
            value={data?.totalAmount}
            color="#F2994A"
            icon={IconCustom({
              iconPath: Dolar,
              style: { fontSize: 36 },
            })}
          />
        </Col>
        <Col flex="1">
          <OverviewCard
            title={L("BOOKING_RESERVATION_OVV_TOTAL_PAID")}
            value={data?.totalPaidAmount}
            color="#27AE60"
            icon={IconCustom({
              iconPath: Dolar,
              style: { fontSize: 36 },
            })}
          />
        </Col>
        <Col flex="1">
          <OverviewCard
            title={L("BOOKING_RESERVATION_OVV_TOTAL_UN_PAID")}
            value={data?.totalUnPaidAmount}
            color="#961212"
            icon={IconCustom({
              iconPath: Dolar,
              style: { fontSize: 36 },
            })}
          />
        </Col>
        <Col flex="1">
          <OverviewCard
            title={L("BOOKING_RESERVATION_OVV_TOTAL_REFUND")}
            value={data?.totalRefund}
            color="#4B5C71"
            icon={IconCustom({
              iconPath: Dolar,
              style: { fontSize: 36 },
            })}
          />
        </Col>
        <Col flex="1">
          <OverviewCard
            title={L("BOOKING_RESERVATION_OVV_DEPOSIT_PER_BOOKING")}
            valueCustom={
              <>
                {data?.totalPaid}/{data?.totalValid}
              </>
            }
            color="#4B5C71"
            icon={<AppstoreOutlined style={{ fontSize: 36 }} />}
          />
        </Col>
      </Row>
    </>
  )
}

export default withRouter(BokingReservationOverview)
