import { L } from "@lib/abpUtility"
import { formatNumber, renderDate } from "@lib/helper"
import { Checkbox, Col, Row } from "antd"

const ContractInfo = ({ detailContract }) => {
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
          {L("CONTRACT_BOOKING_INFO_CONTRACT")}
        </span>
      </Col>
      <Col span={6} className="d-flex flex-column">
        <span className="text-muted text-size-16 mb-1">
          {L("CONTRACT_BOOKING_CREATE_MA_HOP_DONG")}
        </span>
        <span>{detailContract?.code}</span>
      </Col>
      <Col span={6} className="d-flex flex-column">
        <span className="text-muted text-size-16 mb-1">
          {L("CONTRACT_DETAIL_LOAI_HOP_DONG")}
        </span>
        <span>
          {detailContract?.contractType?.name ??
            detailContract?.contractType?.code}
        </span>
      </Col>
      <Col span={6} className="d-flex flex-column">
        <span className="text-muted text-size-16 mb-1">
          {L("CONTRACT_DETAIL_LOAI_THANH_TOAN")}
        </span>
        <span>
          {detailContract?.paymentProgress?.name ??
            detailContract?.paymentProgress?.code}
        </span>
      </Col>
      <Col span={6} className="d-flex flex-column">
        <span className="text-muted text-size-16 mb-1">
          {L("CONTRACT_DETAIL_CHON_TU_BOOKING")}
        </span>
        <span>{detailContract?.booking?.code ?? "-"}</span>
      </Col>
      <Col span={6} className="d-flex flex-column">
        <span className="text-muted text-size-16 mb-1">
          {L("CONTRACT_BOOKING_NGAY_HIEU_LUC")}
        </span>
        <span>{renderDate(detailContract?.validDate) ?? "-"}</span>
      </Col>
      <Col span={6} className="d-flex flex-column">
        <span className="text-muted text-size-16 mb-1">
          {L("CONTRACT_BOOKING_CREATE_NGAY_BAT_DAU")}
        </span>
        <span>{renderDate(detailContract?.fromDate) ?? "-"}</span>
      </Col>
      <Col span={6} className="d-flex flex-column">
        <span className="text-muted text-size-16 mb-1">
          {L("CONTRACT_BOOKING_CREATE_NGAY_KET_THUC")}
        </span>
        <span>{renderDate(detailContract?.toDate) ?? "-"}</span>
      </Col>
      <Col span={6} className="d-flex flex-column">
        <span className="text-muted text-size-16 mb-1">
          {L("CONTRACT_BOOKING_NGAY_THANH_LY")}
        </span>
        <span>{renderDate(detailContract?.expiredDate) ?? "-"}</span>
      </Col>
      <Col span={12} className="d-flex flex-column">
        <span className="text-muted text-size-16 mb-1">
          {L("CONTRACT_BOOKING_CREATE_SO_TIEN_DAT_COC")}
        </span>
        <span>{formatNumber(detailContract?.depositAmount) ?? "-"}</span>
      </Col>
      <Col span={12} className="d-flex flex-column">
        <span className="text-muted text-size-16 mb-1">
          {L("CONTRACT_BOOKING_NGAY_TAO_HOP_DONG")}
        </span>
        <span>{renderDate(detailContract?.signedDate) ?? "-"}</span>
      </Col>
      <Col span={12} className="d-flex flex-column">
        <span className="text-muted text-size-16 mb-1">
          {L("CONTRACT_BOOKING_NGAY_TAO_HOP_DONG")}
        </span>
        <span>{renderDate(detailContract?.contractCreatedDate) ?? "-"}</span>
      </Col>
      <Col span={12} className="d-flex flex-column">
        <span className="text-muted text-size-16 mb-1">
          {L("CONTRACT_BOOKING_NGAY_KY_HOP_DONG")}
        </span>
        <span>{renderDate(detailContract?.signedDate) ?? "-"}</span>
      </Col>
      <Col span={12} className="d-flex flex-column">
        <span className="text-muted text-size-16 mb-1">
          {L("CONTRACT_BOOKING_CREATE_NOTE")}
        </span>
        <span className="text-truncate-3">
          {detailContract?.description ?? "-"}
        </span>
        <span>
          <Checkbox
            className="mr-1"
            name="isActive"
            checked={detailContract?.isActive}
          />

          {L("CONTRACT_BOOKING_CREATE_ISACTIVE")}
        </span>
      </Col>
    </Row>
  )
}

export default ContractInfo
