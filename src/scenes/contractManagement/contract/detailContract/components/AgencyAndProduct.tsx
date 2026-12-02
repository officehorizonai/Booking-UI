import { L } from "@lib/abpUtility"
import { formatNumber, renderDate } from "@lib/helper"
import { Col, Row } from "antd"

const AgencyAndProduct = ({ detailContract }) => {
  return (
    <Row gutter={[4, 16]}>
      <Col span={24}>
        <span
          style={{
            color: "#AC9D64",
            fontSize: 15,
            fontWeight: 600,
          }}
        >
          {L("CONTRACT_DETAIL_DON_VI_BAN_HANG")}
        </span>
      </Col>
      <Col span={6} className="d-flex flex-column">
        <span className=" text-size-16 mb-1" style={{ color: "#64748B" }}>
          {L("CONTRACT_BOOKING_CREATE_DON_VI_BAN_HANG")}
        </span>
        <span>{detailContract?.agencyMaster?.name}</span>
      </Col>
      <Col span={6} className="d-flex flex-column">
        <span className=" text-size-16 mb-1" style={{ color: "#64748B" }}>
          {L("CONTRACT_BOOKING_CREATE_NGAY_TAO_DON_HANG")}
        </span>
        <span>{renderDate(detailContract?.orderCreatedDate) ?? "-"}</span>
      </Col>

      <Col span={12}></Col>
      <Col span={6} className="d-flex flex-column">
        <span className=" text-size-16 mb-1" style={{ color: "#64748B" }}>
          {L("CONTRACT_BOOKING_CREATE_NV_PHU_TRACH")}
        </span>
        <span>{detailContract?.staff?.displayName ?? "-"}</span>
      </Col>
      <Col span={6} className="d-flex flex-column">
        <span className=" text-size-16 mb-1" style={{ color: "#64748B" }}>
          {L("CONTRACT_BOOKING_CREATE_NV_PHU_TRACH_EMAIL")}
        </span>
        <span>{detailContract?.salesUnitEmail ?? "-"}</span>
      </Col>
      <Col span={6} className="d-flex flex-column">
        <span className=" text-size-16 mb-1" style={{ color: "#64748B" }}>
          {L("CONTRACT_BOOKING_CREATE_NV_PHU_TRACH_SDT")}
        </span>
        <span>{detailContract?.salesUnitPhoneNumber ?? "-"}</span>
      </Col>
      <Col span={6} className="d-flex flex-column">
        <span className=" text-size-16 mb-1" style={{ color: "#64748B" }}>
          {L("CONTRACT_BOOKING_CREATE_NV_PHU_TRACH_PHONG_BAN")}
        </span>
        <span>{detailContract?.salesUnitDepartment ?? "-"}</span>
      </Col>

      <Col span={24} className="py-2">
        <span
          style={{
            color: "#AC9D64",
            fontSize: 15,
            fontWeight: 600,
          }}
        >
          {L("CONTRACT_BOOKING_INFO_THONG_TIN_SAN_PHAM")}
        </span>
      </Col>

      <Col span={6} className="d-flex flex-column">
        <span className=" text-size-16 mb-1" style={{ color: "#64748B" }}>
          {L("CONTRACT_CREATE_DU_AN")}
        </span>
        <span>{detailContract?.unit?.project?.projectName ?? "-"}</span>
      </Col>

      <Col span={6} className="d-flex flex-column">
        <span className=" text-size-16 mb-1" style={{ color: "#64748B" }}>
          {L("CONTRACT_CREATE_THAP")}
        </span>
        <span>{detailContract?.unit?.tower?.name ?? "-"}</span>
      </Col>
      <Col span={6} className="d-flex flex-column">
        <span className=" text-size-16 mb-1" style={{ color: "#64748B" }}>
          {L("CONTRACT_CREATE_TEN_SAN_PHAM")}
        </span>
        <span>{detailContract?.unit?.unitName ?? "-"}</span>
      </Col>
      <Col span={6} className="d-flex flex-column">
        <span className=" text-size-16 mb-1" style={{ color: "#64748B" }}>
          {L("CONTRACT_CREATE_GIA_SAN_PHAM")}
        </span>
        <span>{formatNumber(detailContract?.unit?.price) ?? "-"}</span>
      </Col>
    </Row>
  )
}

export default AgencyAndProduct
