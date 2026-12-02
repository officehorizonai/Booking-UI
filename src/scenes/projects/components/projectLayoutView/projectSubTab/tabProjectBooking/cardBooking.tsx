import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import { Card, Col, Row } from "antd"
import { useEffect } from "react"
import { ReactComponent as Building } from "@assets/icons/office-building.svg"
import { CalendarOutlined, MenuOutlined } from "@ant-design/icons"
import { formatNumber, renderDateTime, StatusTag } from "@lib/helper"
import AppDataStore from "@stores/appDataStore"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"

type IProps = {
  bookingData: any
  appDataStore: AppDataStore
}
const CardBooking = inject(Stores.AppDataStore)(
  observer(({ bookingData = {}, ...props }: IProps) => {
    useEffect(() => {}, [])
    const {
      appDataStore: { listBookingStatus },
    } = props
    const thisStatus = listBookingStatus.find(
      (item) => item.id === bookingData?.statusId
    )
    return (
      <Card>
        <Row gutter={[8, 8]}>
          <Col span={12}>
            <span className="text-semi-bold">
              [{bookingData?.cart?.name}] - {bookingData?.id}
            </span>
          </Col>
          <Col span={12} className="text-right">
            <StatusTag
              value={thisStatus?.name}
              color={thisStatus?.color}
              backgroundColor={thisStatus?.backgroundColor}
            />
          </Col>
          <Col span={16}>
            <span title={L("BOOKING_LIST_BOOKING_DATE")}>
              <CalendarOutlined /> {renderDateTime(bookingData?.creationTime)}
            </span>{" "}
            -{" "}
            <span title={L("BOOKING_LIST_BOOKING_EXPIRIED")}>
              <CalendarOutlined /> {renderDateTime(bookingData?.expiredDate)}
            </span>
          </Col>
          <Col span={8} className="text-right">
            {bookingData?.customers[0]?.customer?.fullName ?? "--"}
          </Col>
          <Col span={12}>
            [{bookingData?.unit?.fullUnitCode ?? "--"}]{" "}
            {bookingData?.unit?.unitName ?? "--"}
          </Col>
          <Col span={12} className="text-right text-semi-bold text-green">
            {L("UNIT_CART_DOP_PRICE")}
            {formatNumber(bookingData?.depositAmountForBooking)} VNĐ
          </Col>

          <Col span={12}>
            <div className="flex gap-2">
              <span>
                <Building /> {bookingData?.unit?.tower?.name}
              </span>
              <span>
                <MenuOutlined className="text-primary" />
                {bookingData?.unit?.unitFloor[0]?.floorName}
              </span>
            </div>
          </Col>
          <Col span={12} className="text-right text-semi-bold color-blue">
            {L("UNIT_CART_LUF_PRICE")}
            {formatNumber(bookingData?.unit?.landUseFee)} VNĐ
          </Col>
          <Col span={12}>
            <div className="flex gap-2"></div>
          </Col>
          <Col span={12} className="text-right text-semi-bold text-primary">
            {L("UNIT_CART_NET_PRICE")}
            {formatNumber(bookingData?.unit?.price)} VNĐ
          </Col>
        </Row>
      </Card>
    )
  })
)

export default withRouter(CardBooking)
