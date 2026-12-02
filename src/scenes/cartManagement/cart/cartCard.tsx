import React from "react"
import { Col, Row } from "antd"
import { formatNumber, renderDateTime } from "@lib/helper"
import { L } from "@lib/abpUtility"
import {
  CalendarOutlined,
  EnvironmentFilled,
  HomeOutlined,
} from "@ant-design/icons"
import { ReactComponent as Bell } from "@assets/icons/booking.svg"

interface Props {
  data: any
  onClick?: (booking?: any) => void
}

const CartCard: React.FC<Props> = ({ data = {}, onClick }) => {
  const handleCardClick = () => {
    if (onClick) {
      onClick(data)
    }
  }

  return (
    <div className="card-mobile" onClick={handleCardClick}>
      <Row gutter={[8, 0]}>
        <Col span={24}>
          <span className="color-blue">{data.code}</span>{" "}
        </Col>
        <Col span={24}>
          <span className="text-semi-bold">{data.name}</span>{" "}
        </Col>
        <Col span={16}>
          <span className="text-size-12">
            <EnvironmentFilled style={{ color: "#eb5757" }} />{" "}
            {data.project?.projectName || "--"}
          </span>
        </Col>
        <Col span={8}>
          <span className="text-size-12">
            <HomeOutlined style={{ color: "#27AE60" }} />{" "}
            {formatNumber(data.totalProduct)} {L("CART_CARD_UNIT_PRODUCT")}
          </span>
        </Col>
        <Col span={16}>
          <span className="text-size-12">
            <CalendarOutlined className="text-blue" />{" "}
            {renderDateTime(data.startShowCart)} -
            {renderDateTime(data.endShowCart)}
          </span>
        </Col>
        <Col span={8}>
          <span className="flex center-items gap-1 h-100 text-size-12">
            <Bell style={{ width: 12 }} /> {formatNumber(data.totalBookings)}{" "}
            {L("CART_CARD_TOTAL_BOOKING")}
          </span>
        </Col>
        <Col span={24}>
          <span
            style={{
              color: data.isCommonCart ? "#096DD9" : "#27AE60",
              backgroundColor: data.isCommonCart ? "#E6F7FF" : "#E6F9EE",
              borderRadius: 16,
              padding: "4px 8px",
              width: "fit-content",
              fontWeight: 600,
              textAlign: "center",
              fontSize: "12px",
            }}
          >
            {L(
              data.isCommonCart
                ? "CART_DETAIL_COMMON_CART"
                : "CART_DETAIL_PRIVATE_CART"
            )}
          </span>
        </Col>
      </Row>
    </div>
  )
}

export default CartCard
