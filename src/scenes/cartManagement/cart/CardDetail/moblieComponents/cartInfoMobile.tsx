import React from "react"
import withRouter from "@components/Layout/Router/withRouter"
import { Col, Row } from "antd"
import { L } from "@lib/abpUtility"
import {
  BorderOutlined,
  CalendarOutlined,
  FlagOutlined,
  InfoCircleOutlined,
  NumberOutlined,
} from "@ant-design/icons"
import { ReactComponent as Building } from "@assets/icons/Building.svg"
import { renderDateTime } from "@lib/helper"
import TabAgencyMasterMobile from "./TabAgencyMasterMobile"
import TabSalePolicyMobile from "./TabSalePolicyMobile"
interface IProps {
  isEdit: boolean
  detailData: any
}

const CartInfoMobile = ({ detailData, ...props }: IProps) => {
  return (
    <div className="p-1 flex column gap-2">
      <Row gutter={[8, 8]}>
        <Col span={24} className="mb-1 flex gap-1">
          <span
            style={{
              backgroundColor: "#EED9D9",
              padding: "2px 6px",
              borderRadius: 8,
            }}
          >
            <InfoCircleOutlined className="text-primary" />
          </span>
          <span className="text-primary text-semi-bold">
            {L("CART_DETAIL_CART_INFO")}
          </span>
        </Col>
        <Col span={24} className="flex space-between">
          <span>
            <NumberOutlined className="text-primary" />{" "}
            {L("MASTER_DATA_PHASE_CODE")}
          </span>
          <span>{detailData?.code}</span>
        </Col>
        <Col span={24} className="flex space-between border-b pb-2">
          <span>
            <FlagOutlined className="text-primary" /> {L("CART_LIST_CART_NAME")}
          </span>
          <span>{detailData?.name}</span>
        </Col>
        <Col span={24} className="flex space-between border-b pb-2">
          <span className="flex space-between gap-1 ">
            <Building style={{ width: 14 }} /> {L("CART_DETAIL_PROJECT")}
          </span>
          <span>{detailData?.project?.projectName}</span>
        </Col>
        <Col span={24} className="flex space-between ">
          <span className="flex space-between gap-1 text-size-12">
            <CalendarOutlined className="text-primary" />{" "}
            {L("CART_DETAIL_TIME_CART")}
          </span>
          <span className="text-right text-size-12">
            <span className="text-green" style={{ textWrap: "nowrap" }}>
              {renderDateTime(detailData?.startShowCart)}
            </span>{" "}
            -{" "}
            <span className="text-error" style={{ textWrap: "nowrap" }}>
              {" "}
              {renderDateTime(detailData?.endShowCart)}
            </span>
          </span>
        </Col>
        <Col span={24} className="flex space-between ">
          <span className="flex space-between gap-1 text-size-12">
            <CalendarOutlined className="text-primary" />{" "}
            {L("CART_DETAIL_TIME_BOOKING")}
          </span>
          <span className="text-right text-size-12">
            <span className="text-green" style={{ textWrap: "nowrap" }}>
              {renderDateTime(detailData?.startBooking)}
            </span>{" "}
            -{" "}
            <span className="text-error" style={{ textWrap: "nowrap" }}>
              {" "}
              {renderDateTime(detailData?.endBooking)}
            </span>
          </span>
        </Col>
        {/* SÀN */}
        <Col span={24} className="mt-2 flex gap-1">
          <span
            style={{
              backgroundColor: "#EED9D9",
              padding: "2px 6px",
              borderRadius: 8,
            }}
          >
            <BorderOutlined className="text-primary" />
          </span>
          <span className="text-primary text-semi-bold">
            {L("PROJECT_BOOKING_AGENCY_MASTER")}
          </span>
        </Col>
        <Col span={24}>
          <TabAgencyMasterMobile cartId={detailData?.id} isEdit={false} />
        </Col>

        {/* CSBH */}
        <Col span={24} className="mt-2 flex gap-1">
          <span
            style={{
              backgroundColor: "#EED9D9",
              padding: "2px 6px",
              borderRadius: 8,
            }}
          >
            <BorderOutlined className="text-primary" />
          </span>
          <span className="text-primary text-semi-bold">
            {L("SALE_POLICY_DETAIL_PANEL_SALE_POLICY")}
          </span>
        </Col>
        <Col span={24}>
          <TabSalePolicyMobile
            values={detailData?.salesPolicies}
            projectId={detailData?.projectId}
            isEdit={false}
          />
        </Col>
      </Row>
    </div>
  )
}

export default withRouter(CartInfoMobile)
