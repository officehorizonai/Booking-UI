import { L } from "@lib/abpUtility"
import { renderDate } from "@lib/helper"
import { Col, Row, Switch, Tabs } from "antd"
import { useState } from "react"

const ContractCustomers = ({ detailContract }) => {
  const [activeKey, setActiveKey] = useState<string>()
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
          {L("CONTRACT_DETAIL_KHACH_HANG")}
        </span>
      </Col>
      <Col span={24}>
        <Tabs activeKey={activeKey} onChange={(key) => setActiveKey(key)}>
          {detailContract?.contractCustomers?.map((field, index) => {
            return (
              <Tabs.TabPane
                key={index}
                tab={
                  <div className="flex gap-2">
                    <span>{field?.customerName}</span>
                  </div>
                }
              >
                <Row gutter={[4, 16]}>
                  <Col span={6} className="d-flex flex-column">
                    <span
                      className=" text-size-16 mb-1"
                      style={{ color: "#64748B" }}
                    >
                      {L("CUSTOMER_DETAIL_KHACH_HANG_TEN")}
                    </span>
                    <span>{field?.customerName}</span>
                  </Col>
                  <Col span={6} className="d-flex flex-column">
                    <span
                      className=" text-size-16 mb-1"
                      style={{ color: "#64748B" }}
                    >
                      {L("CUSTOMER_DETAIL_MA_KHACH_HANG")}
                    </span>
                    <span>
                      {field?.id} - {field?.customerName}
                    </span>
                  </Col>
                  <Col span={6} className="d-flex flex-column">
                    <span
                      className=" text-size-16 mb-1"
                      style={{ color: "#64748B" }}
                    >
                      {L("CUSTOMER_DETAIL_SDT_KH")}
                    </span>
                    <span>{field?.customerPhone}</span>
                  </Col>
                  <Col span={6} className="d-flex flex-column">
                    <span
                      className=" text-size-16 mb-1"
                      style={{ color: "#64748B" }}
                    >
                      {L("CUSTOMER_DETAIL_EMAIL_KH")}
                    </span>
                    <span>{field?.customerEmail ?? "-"}</span>
                  </Col>
                  <Col span={6} className="d-flex flex-column">
                    <span
                      className=" text-size-16 mb-1"
                      style={{ color: "#64748B" }}
                    >
                      {L("CUSTOMER_DETAIL_CCCD_KH")}
                    </span>
                    <span>{field?.identifierCardNumber ?? "-"}</span>
                  </Col>
                  <Col span={6} className="d-flex flex-column">
                    <span
                      className=" text-size-16 mb-1"
                      style={{ color: "#64748B" }}
                    >
                      {L("CUSTOMER_DETAIL_NOI_CAP_CCCD")}
                    </span>
                    <span>{field?.idIssuedPlace ?? "-"}</span>
                  </Col>
                  <Col span={6} className="d-flex flex-column">
                    <span
                      className=" text-size-16 mb-1"
                      style={{ color: "#64748B" }}
                    >
                      {L("CUSTOMER_DETAIL_NGAY_CAP_CCCD")}
                    </span>
                    <span>{renderDate(field?.idIssuedDate) ?? "-"}</span>
                  </Col>
                  <Col span={6} className="d-flex flex-column">
                    <span
                      className=" text-size-16 mb-1"
                      style={{ color: "#64748B" }}
                    >
                      {L("CUSTOMER_DETAIL_NOI_CAP_MA_SO_THUE")}
                    </span>
                    <span>{field?.taxCode ?? "-"}</span>
                  </Col>
                  <Col span={24}>
                    <Row gutter={[4, 4]}>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("COUNTRY")}
                        </span>
                        <span>
                          {field?.permanentCountry?.countryName ?? "-"}
                        </span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("PROVINCE")}
                        </span>
                        <span>
                          {field?.permanentProvince?.provinceName ?? "-"}
                        </span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("DISTRICT")}
                        </span>
                        <span>
                          {field?.permanentDistrict?.districtName ?? "-"}
                        </span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CONTRACT_CREATE_ADDRESS_THUONG_TRU_DIA_CHI")}
                        </span>
                        <span>{field?.permanentAddress ?? "-"}</span>
                      </Col>
                    </Row>
                  </Col>
                  <Col span={24}>
                    <Row gutter={[4, 4]}>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("COUNTRY")}
                        </span>
                        <span>{field?.contactCountry?.countryName ?? "-"}</span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("PROVINCE")}
                        </span>
                        <span>
                          {field?.contactProvince?.provinceName ?? "-"}
                        </span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("DISTRICT")}
                        </span>
                        <span>
                          {field?.contactDistrict?.districtName ?? "-"}
                        </span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CONTRACT_CREATE_ADDRESS_DIA_CHI_LIEN_LAC")}
                        </span>
                        <span>{field?.contactAddress ?? "-"}</span>
                      </Col>

                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CUSTOMER_DETAIL_TEN_NGUOI_LIEN_HE")}
                        </span>
                        <span>{field?.contactPersonName ?? "-"}</span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CUSTOMER_DETAIL_SDT_NGUOI_LIEN_HE")}
                        </span>
                        <span>{field?.contactPersonPhoneNumber ?? "-"}</span>
                      </Col>

                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CUSTOMER_DETAIL_EMAIL_NGUOI_LIEN_HE")}
                        </span>
                        <span>{field?.contactPersonEmail ?? "-"}</span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CUSTOMER_DETAIL_MOI_QUAN_HE")}
                        </span>
                        <span>{field?.relationship ?? "-"}</span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CUSTOMER_DETAIL_TEN_TO_CHUC")}
                        </span>
                        <span>{field?.organizationName ?? "-"}</span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CUSTOMER_DETAIL_MA_SO_GCNDKDN")}
                        </span>
                        <span>{field?.certificateNumber ?? "-"}</span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CUSTOMER_DETAIL_TO_CHUC_NOI_CAP")}
                        </span>
                        <span>{field?.certificateIssuedBy ?? "-"}</span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CUSTOMER_DETAIL_TO_CHUC_NGAY_CAP")}
                        </span>
                        <span>
                          {renderDate(field?.certificateIssuedDate) ?? "-"}
                        </span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CUSTOMER_DETAIL_DIA_CHI_TO_CHUC")}
                        </span>
                        <span>{field?.organizationAddress ?? "-"}</span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CUSTOMER_DETAIL_PHONE_TO_CHUC")}
                        </span>
                        <span>{field?.organizationPhone ?? "-"}</span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CUSTOMER_DETAIL_FAX_TO_CHUC")}
                        </span>
                        <span>{field?.organizationFax ?? "-"}</span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CUSTOMER_DETAIL_MST_TO_CHUC")}
                        </span>
                        <span>{field?.organizationTaxCode ?? "-"}</span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          <Switch checked={field?.isInContract} />{" "}
                          {L("BOOKING_DETAIL_CUSTOMER_COMPANY_CLIENT")}
                        </span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          <Switch checked={field?.isInContract ?? false} />{" "}
                          {L("BOOKING_DETAIL_CUSTOMER_IS_IN_CONTRACT")}
                        </span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          <Switch
                            checked={field?.isVietnamOwnerLand ?? false}
                          />{" "}
                          {L("BOOKING_DETAIL_CUSTOMER_VIET_NAM_OWNER_LAND")}
                        </span>
                      </Col>
                      <Col span={6} className="d-flex flex-column">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          <Switch
                            checked={field?.isReceiveNotification ?? false}
                          />{" "}
                          {L("BOOKING_DETAIL_CUSTOMER_IS_RECEIVE_NOTIFICATION")}
                        </span>
                      </Col>
                      <Col span={24} className="d-flex flex-column mt-1">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          <Switch
                            checked={field?.isSignLongContract ?? false}
                          />{" "}
                          {L("BOOKING_DETAIL_CUSTOMER_SIGN_LONG_CONTRACT")}
                        </span>
                      </Col>
                      <Col span={24} className="py-2">
                        <span
                          style={{
                            color: "#AC9D64",
                            fontSize: 15,
                            fontWeight: 600,
                          }}
                        >
                          {L("CONTRACT_BOOKING_INFO_THONG_TIN_NGAN_HANG")}
                        </span>
                      </Col>
                      <Col span={6} className="d-flex flex-column mt-1">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CUSTOMER_DETAIL_NGAN_HANG_NGUOI_HUONG_THU")}
                        </span>
                        <span>{field?.beneficiary ?? "-"}</span>
                      </Col>
                      <Col span={6} className="d-flex flex-column mt-1">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CUSTOMER_DETAIL_NGAN_HANG_SO_TAI_KHOAN")}
                        </span>
                        <span>{field?.bankNumber ?? "-"}</span>
                      </Col>
                      <Col span={6} className="d-flex flex-column mt-1">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CUSTOMER_DETAIL_NGAN_HANG_TEN_NGAN_HANG")}
                        </span>
                        <span>{field?.bankName ?? "-"}</span>
                      </Col>
                      <Col span={6} className="d-flex flex-column mt-1">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CUSTOMER_DETAIL_NGAN_HANG_SWIFT_CODE")}
                        </span>
                        <span>{field?.bankSwiftCode ?? "-"}</span>
                      </Col>
                      <Col span={12} className="d-flex flex-column mt-1">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CUSTOMER_DETAIL_NGAN_HANG_CHI_NHANH")}
                        </span>
                        <span>{field?.bankBranch ?? "-"}</span>
                      </Col>
                      <Col span={12} className="d-flex flex-column mt-1">
                        <span
                          className=" text-size-16 mb-1"
                          style={{ color: "#64748B" }}
                        >
                          {L("CUSTOMER_DETAIL_NGAN_HANG_DIA_CHI")}
                        </span>
                        <span>{field?.BankAddress ?? "-"}</span>
                      </Col>
                    </Row>
                  </Col>
                </Row>
              </Tabs.TabPane>
            )
          })}
        </Tabs>
      </Col>
    </Row>
  )
}

export default ContractCustomers
