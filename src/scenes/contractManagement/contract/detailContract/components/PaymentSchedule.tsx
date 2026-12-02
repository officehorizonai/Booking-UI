import { L } from "@lib/abpUtility"
import { Col, Row, Select, Switch } from "antd"
import { MenuOutlined, PercentageOutlined } from "@ant-design/icons"
import { ReactComponent as Dolar } from "@assets/icons/dolar.svg"
import { convertNumberToWords, formatNumber } from "@lib/helper"
import {
  DiscountSourceTypeEnum,
  getOptionsFromEnum,
  PromotionCalculationTypeEnum,
  PromotionProgramType,
} from "@lib/enum"
import NumberInput from "@components/Inputs/NumberInput"
const promotionCalculationTypeOption = getOptionsFromEnum(
  PromotionCalculationTypeEnum,
  "PROMOTION_CALCULATION_TYPE"
)
const discountSourceTypeOption = getOptionsFromEnum(
  DiscountSourceTypeEnum,
  "DISCOUNT_SOURCE_TYPE"
)
const PaymentSchedule = ({ detailContract }) => {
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
          {L("CONTRACT_DETAIL_CHINH_SACH_BAN_HANG")}
        </span>
      </Col>

      <Col span={8}>
        <Col span={24} className="d-flex flex-column">
          <span className=" text-size-16 mb-1" style={{ color: "#64748B" }}>
            {L("CONTRACT_DETAIL_CHINH_SACH_BAN_HANG")}
          </span>
          <span>{detailContract?.salesPolicyId}</span>
        </Col>

        <Col span={24} className="flex justify-content-between">
          <span
            style={{
              color: "#AC9D64",
              fontSize: 15,
              fontWeight: 600,
            }}
          >
            {L("CONTRACT_BOOKING_CHUONG_TRINH_KHUYEN_MAI")}
          </span>
          {/* <span
                  onClick={onAddPromotionProgramSpecial}
                  style={{
                    color: "#AC9D64",
                    fontSize: 15,
                    fontWeight: 600,
                  }}
                >
                  <PlusCircleOutlined className="mr-1" />
                  {L("CONTRACT_BOOKING_ADD_CHUONG_TRINH_KHUYEN_MAI")}
                </span> */}
        </Col>
        <Col span={24}>
          {(detailContract?.promotionPrograms ?? []).map((item) => {
            return (
              <div className="sort-item mb-2 mr-1 d-flex">
                <MenuOutlined
                  style={{
                    color:
                      item?.type === PromotionProgramType.Special
                        ? "#961212"
                        : "#AC9D64",
                    fontSize: "20px",
                  }}
                  className="mr-2"
                />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    border:
                      item?.type === PromotionProgramType.Special
                        ? "1px solid #961212"
                        : "1px solid #ccc",
                    padding: "5px 10px",
                    width: "100%",
                    borderRadius: "5px",
                  }}
                  className="d-flex align-items-center"
                >
                  <div className="d-flex">
                    <Switch size="small" checked={true} />
                    <span className="ml-2">{item.name}</span>
                  </div>
                  <div className="d-flex align-items-center">
                    {item?.amount ? (
                      <Dolar />
                    ) : (
                      <PercentageOutlined
                        style={{
                          color:
                            item?.type === PromotionProgramType.Special
                              ? "#961212"
                              : "#AC9D64",
                        }}
                      />
                    )}
                    <span
                      className="ml-2"
                      style={{
                        color:
                          item?.type === PromotionProgramType.Special
                            ? "#961212"
                            : "#AC9D64",
                      }}
                    >
                      {item?.amount
                        ? formatNumber(item.amount)
                        : item?.percentage}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </Col>
        <Col span={12}>
          <span
            style={{
              color: "#AC9D64",
              fontSize: 15,
              fontWeight: 600,
            }}
          >
            {L("CONTRACT_BOOKING_THONG_TIN_DON_HANG")}
          </span>
        </Col>
        <Col span={24}>
          <Row gutter={[8, 16]}>
            <Col span={14} className="mb-2">
              {L("CONTRACT_BOOKING_GIA_SAN_PHAM_1")}
            </Col>
            <Col span={10} className="d-flex justify-content-end mb-2">
              {formatNumber(detailContract?.unit?.price) || 0} VND
            </Col>
            <Col span={14} className="d-flexalign-items-center">
              {L("CONTRACT_BOOKING_CACH_TINH_KM_2")}
            </Col>
            <Col span={10} className="d-flex justify-content-end">
              <Select
                value={detailContract?.calculationMethod}
                options={promotionCalculationTypeOption}
                disabled
              />
            </Col>
            <Col span={14} className="d-flex align-items-center">
              {L("CONTRACT_BOOKING_TINH_CHIEC_KHAU_3")}
            </Col>
            <Col span={10} className="d-flex justify-content-end">
              <Select
                value={detailContract?.calculationDiscount}
                options={discountSourceTypeOption}
                disabled
              />
            </Col>
            <Col span={14} className="d-flex align-items-center">
              {L("CONTRACT_BOOKING_PHI_BAO_TRI_4")}
            </Col>
            <Col span={10} className="d-flex justify-content-end">
              <NumberInput min={0} onChange={detailContract?.phiBaoTri} />
            </Col>
            <Col span={14} className="d-flex align-items-center">
              {L("CONTRACT_BOOKING_THUE_VAT_5")}:
            </Col>
            <Col span={10} className="d-flex justify-content-end ">
              <NumberInput min={0} value={detailContract?.vatTax} />
            </Col>
            <Col span={14} className="d-flex align-items-center">
              {L("CONTRACT_LAND_USE_FEE_6")}:
            </Col>
            <Col span={10} className="d-flex justify-content-end ">
              <NumberInput
                disabled
                min={0}
                value={detailContract?.landUseFee}
              />
            </Col>
            <Col span={14} className="d-flex align-items-center">
              {L("CONTRACT_TIEN_CHIEC_KHAU_THEO_PHAN_TRAM_7")}:
            </Col>

            <Col span={10} className="d-flex justify-content-end ">
              <span style={{ fontWeight: 700, color: "#9B51E0" }}>
                {formatNumber(detailContract?.discountAmountPercent) || 0} VND
              </span>
            </Col>
            <Col span={14} className="d-flex align-items-center">
              {L("CONTRACT_TIEN_CHIEC_KHAU_TRUC_TIEP_8")}:
            </Col>

            <Col span={10} className="d-flex justify-content-end ">
              <span style={{ fontWeight: 700, color: "#9B51E0" }}>
                {formatNumber(detailContract?.discountAmount) || 0} VND
              </span>
            </Col>
            <Col span={14} className="d-flex align-items-center">
              {L("CONTRACT_TIEN_CHIEC_KHAU_SPECIAL_9")}:
            </Col>

            <Col span={10} className="d-flex justify-content-end ">
              <span style={{ fontWeight: 700, color: "#9B51E0" }}>
                {formatNumber(detailContract?.totalAmount) || 0} VND
              </span>
            </Col>
            <Col span={14} className="d-flex align-items-center">
              {L("CONTRACT_GIA_TRI_SAN_PHAM_SAU_CHIEC_KHAU_10")}:
            </Col>

            <Col span={10} className="d-flex justify-content-end ">
              <span style={{ fontWeight: 700, color: "#AC9D64" }}>
                {formatNumber(detailContract?.amountIncludeVat) || 0} VND
              </span>
            </Col>
            <Col span={14} className="d-flex align-items-center">
              {L("CONTRACT_TIEN_THUE_VAT_11")}:
            </Col>

            <Col span={10} className="d-flex justify-content-end ">
              <span style={{ fontWeight: 700, color: "#1178F5" }}>
                {formatNumber(
                  (detailContract?.unit?.price / 100) * detailContract?.vatTax
                ) || 0}{" "}
                VND
              </span>
            </Col>
            <Col span={14} className="d-flex align-items-center">
              {L("CONTRACT_TIEN_GIAM_LUF_VAT_12")}:
            </Col>

            <Col span={10} className="d-flex justify-content-end ">
              <span style={{ fontWeight: 700, color: "#1178F5" }}>
                {formatNumber(detailContract?.unit?.landUseFee) || 0} VND
              </span>
            </Col>
            <Col span={14} className="d-flex align-items-center">
              {L("CONTRACT_TIEN_BAO_TRI_13")}:
            </Col>

            <Col span={10} className="d-flex justify-content-end ">
              <span style={{ fontWeight: 700, color: "#1178F5" }}>
                {formatNumber(detailContract?.maintenanceAmount) || 0} VND
              </span>
            </Col>
            <Col span={14} className="d-flex align-items-center">
              <span style={{ fontWeight: 700, color: "#F63057" }}>
                {L("CONTRACT_BOOKING_THANH_TIEN")}:
              </span>
            </Col>
            <Col span={10} className="d-flex justify-content-end ">
              <span style={{ fontWeight: 700, color: "#F63057" }}>
                {formatNumber(detailContract?.amountIncludeVat) || 0} VND
              </span>
            </Col>
            <Col span={24} className="d-flex ">
              <span>
                {L("CONTRACT_BOOKING_THANH_TIEN_BANG_CHU_VIET")}:{" "}
                {convertNumberToWords(detailContract?.amountIncludeVat)}
              </span>
            </Col>
          </Row>
        </Col>
      </Col>
      <Col span={16} className="d-flex flex-column">
        <span className=" text-size-16 mb-1" style={{ color: "#64748B" }}>
          {L("CONTRACT_BOOKING_CREATE_CHINH_SACH_MO_TA")}
        </span>
        <span>{detailContract?.description ?? "-"}</span>
      </Col>
    </Row>
  )
}

export default PaymentSchedule
