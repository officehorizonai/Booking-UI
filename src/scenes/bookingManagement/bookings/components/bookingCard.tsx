import React from "react"
import { Badge, Card, Col, Row } from "antd"
import {
  formatNumber,
  RenderCountDownByMinute,
  renderDateTime,
  StatusTag,
} from "@lib/helper"
import { L } from "@lib/abpUtility"
import { AccountTypeEnum, BookingStatusEnum } from "@lib/enum"
import { HourglassOutlined } from "@ant-design/icons"

interface Props {
  data: any
  onClick?: (booking?: any) => void
  listBookingStatus: any[]
}

const BookingCard: React.FC<Props> = ({
  data = {},
  onClick,
  listBookingStatus = [],
}) => {
  const handleCardClick = () => {
    if (onClick) {
      onClick(data)
    }
  }
  const userInfo = JSON.parse(abp.utils.getCookieValue("userInfo"))
  const isAdminStaff = userInfo?.ouCode === AccountTypeEnum.STAFF

  const renderTimeCountdown = (data) => {
    let comp = <></>
    if (isAdminStaff) {
      switch (data?.statusId) {
        case BookingStatusEnum.UPDATED_DEPOSITED_UNC:
        case BookingStatusEnum.UPDATED_PURCHASE_UNC:
        case BookingStatusEnum.UPDATED_DEPOSIT_SLIP:
          comp = (
            <div
              title={L("BOOKING_DETAIL_APPROVAL_TIME_REMAINING")}
              className="flex gap-1 text-blue"
            >
              <HourglassOutlined />
              <RenderCountDownByMinute
                expiryDate={data?.willAdminApprovalExpiredIn}
              />
            </div>
          )
          break
        case BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC:
        case BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSITED_UNC:
        case BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP:
          comp = (
            <div
              title={L("BOOKING_DETAIL_SUBMIT_TIME_REMAINING")}
              className="flex gap-1 text-purple"
            >
              <HourglassOutlined />
              <RenderCountDownByMinute expiryDate={data?.willExpiredIn} />
            </div>
          )
          break
        default:
          comp = <></>
          break
      }
    } else {
      switch (data?.statusId) {
        case BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC:
        case BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSITED_UNC:
        case BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP:
          comp = (
            <div
              title={L("BOOKING_DETAIL_SUBMIT_TIME_REMAINING")}
              className="flex gap-1 text-purple"
            >
              <HourglassOutlined />
              <RenderCountDownByMinute expiryDate={data?.willExpiredIn} />
            </div>
          )
          break
        case BookingStatusEnum.EXPIRED:
        case BookingStatusEnum.CANCELLED:
        case BookingStatusEnum.CANCEL_REQUEST:
        case BookingStatusEnum.APPROVED_DEPOSIT_SLIP:
          comp = <></>
          break
        default:
          comp = (
            <div className="flex gap-1 ">
              {L("BOOKING_DETAIL_PRIORITY")}:{" "}
              <Badge showZero count={data?.order} />
            </div>
          )
          break
      }
    }
    return <div className="text-semi-bold">{comp}</div>
  }

  const primaryCustomer = data.customers?.[0]?.customer
  const customerName = primaryCustomer?.fullName || "N/A"
  const primaryPhone =
    primaryCustomer?.customerPhoneNumbers?.find((p) => p.isPrimary)
      ?.phoneNumber || ""
  const currentStatus = listBookingStatus?.find(
    (item) => item?.id === data.statusId
  )
  return (
    <Card onClick={handleCardClick}>
      <Row gutter={[8, 4]}>
        <Col span={9}>
          {L("BOOKING_CARD_ID")}: #{data.code}
        </Col>
        <Col span={15}>
          <StatusTag
            value={currentStatus?.name}
            color={currentStatus?.color}
            backgroundColor={currentStatus?.backgroundColor}
          />
        </Col>
        <Col span={9}>{L("BOOKING_CARD_PRODUCT")}</Col>
        <Col span={15} className="flex column">
          <div>{data.unit?.unitName || "--"}</div>
          <div>{formatNumber(data.unit?.price)}</div>
        </Col>
        <Col span={9}>{L("BOOKING_CARD_CREATION_TIME")}</Col>
        <Col span={15}>{renderDateTime(data.creationTime)}</Col>
        <Col span={9}>{L("BOOKING_CARD_CUSTOMER")}</Col>
        <Col span={15} className="flex column">
          <div>{customerName}</div>
          <div>{primaryPhone}</div>
        </Col>
        <Col span={9}> {L("BOOKING_CARD_AGENCYMASTER")}</Col>
        <Col span={15} className="flex column">
          <div>{data.agencyMaster?.name || "--"}</div>
          <div>{data.staff?.displayName || "--"}</div>
        </Col>
        <Col span={24}>
          <div title={L("BOOKING_LIST_BOOKING_EXPIRIED")}>
            {renderTimeCountdown(data)}
          </div>
        </Col>
      </Row>
    </Card>
  )
}

export default BookingCard
