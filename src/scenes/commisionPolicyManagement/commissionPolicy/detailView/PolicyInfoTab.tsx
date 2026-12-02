import { L } from "@lib/abpUtility"
import { renderDate } from "@lib/helper"
import { OptionModel } from "@models/global"
import { Card, Checkbox, Col, Row } from "antd"
import React from "react"
import ApplicationSection from "../createForm/applicationSection"

type Props = {
  detailData: any
  hoahongData: { result: OptionModel[] } | undefined
  phuongThucTinhData: { result: OptionModel[] } | undefined
  renderField: (label: string, value: any) => React.ReactElement
  isShowApplicationSection?: boolean
}

const PolicyInfoTab: React.FC<Props> = ({
  detailData,
  hoahongData,
  phuongThucTinhData,
  renderField,
  isShowApplicationSection = true,
}) => {
  return (
    <div>
      <Card className="mb-3">
        <Row gutter={[24, 0]}>
          <Col span={6}>
            {renderField(L("POLICY_CODE"), detailData?.maChuongTrinh)}
          </Col>
          <Col span={6}>
            {renderField(L("POLICY_NAME"), detailData?.tenChuongTrinh)}
          </Col>
          <Col span={6}>
            {renderField(
              L("COMMISSION_TYPE"),
              detailData?.loaiHoaHong ||
              hoahongData?.result.find(
                (item) => item.value === detailData?.maLoaiHoaHong
              )?.label ||
              ""
            )}
          </Col>
          <Col span={6}>{renderField(L("PROJECT"), detailData?.tenDA)}</Col>
        </Row>
        <Row gutter={[24, 0]}>
          <Col span={6}>
            {renderField(L("PRICE_TYPE"), detailData?.loaiGia)}
          </Col>
          <Col span={6}>
            {renderField(L("POLICY_TYPE"), detailData?.tenLoaiChiTieu)}
          </Col>
          <Col span={6}>
            {renderField(
              L("CALCULATION_METHOD"),
              detailData?.tenPTTT ||
              phuongThucTinhData?.result.find(
                (item) => item.value === detailData?.maLoaiPTTT || 0
              )?.label ||
              ""
            )}
          </Col>
          <Col span={6}>
            {renderField(L("NOTIFY_NUMBER"), detailData?.soThongBao)}
          </Col>
        </Row>
        <Row gutter={[24, 0]}>
          <Col span={6}>
            {renderField(L("DATE_TYPE"), detailData?.loaiNgay)}
          </Col>
          <Col span={6}>
            {renderField(L("START_TIME"), renderDate(detailData?.tuNgay))}
          </Col>
          <Col span={6}>
            {renderField(L("END_TIME"), renderDate(detailData?.denNgay))}
          </Col>
          <Col span={6}>{renderField(L("MAX_SLOTS"), detailData?.soSuat)}</Col>
        </Row>
        <Row gutter={[24, 0]}>
          <Col span={6}>
            {renderField(L("DATE_TYPE_2"), detailData?.loaiNgay2)}
          </Col>
          <Col span={6}>
            {renderField(L("START_TIME"), renderDate(detailData?.tuNgay2))}
          </Col>
          <Col span={6}>
            {renderField(L("END_TIME"), renderDate(detailData?.denNgay2))}
          </Col>
          <Col span={6}>
            {renderField(L("DETAIL_BUDGET_COMMISSION"), detailData?.budgetCommissionName)}
          </Col>

        </Row>
        <Row gutter={[24, 0]}>
          {detailData?.totalScheduleQualify > 0 && (
            <Col span={6}>
              {renderField(
                L("HAS_TOTAL_SCHEDULE_QUALIFY"),
                detailData?.totalScheduleQualify
              )}
            </Col>
          )}
          <Col span={6}>
            {renderField(L("ATTRIBUTES"), detailData?.tenThuocTinhs)}
          </Col>
        </Row>
        <Row gutter={[24, 0]}>
          <Col span={6}>
            <div style={{ marginBottom: "16px" }}>
              <div className="flex gap-2" style={{ fontSize: "13px" }}>
                <Checkbox
                  checked={detailData?.isDieuKienTT || false}
                  disabled
                />
                {L("APPLY_CALCULATE_COMMISSION")}
              </div>
            </div>
          </Col>
          {detailData?.isDieuKienTT && (
            <>
              <Col span={6}>
                {renderField(
                  L("PAYMENT_CONDITION_SECTION"),
                  detailData?.maLoaiDieuKien === 1
                    ? L("BY_QUOTA")
                    : L("BY_HĐMB_VALUE")
                )}
              </Col>
              <Col span={6}>
                {renderField(
                  detailData?.maLoaiDieuKien === 1
                    ? L("PAYMENT_BATCH")
                    : L("PAYMENT_RATE_PERCENTAGE"),
                  detailData?.maLoaiDieuKien === 1
                    ? detailData?.giaTriDieuKien
                    : `${detailData?.tyLeDieuKien}%`
                )}
              </Col>
              <Col span={6}>
                {detailData?.hasContractQualify === true
                  ? renderField(
                    L("HAS_CONTRACT_QUALIFY"),
                    detailData?.hasContractQualify
                      ? L("HAS_CONTRACT_QUALIFY_TRUE")
                      : L("HAS_CONTRACT_QUALIFY_FALSE")
                  )
                  : ""}
              </Col>
            </>
          )}
          <Col span={6}>
            <div style={{ marginBottom: "16px" }}>
              <div className="flex gap-2" style={{ fontSize: "13px" }}>
                <Checkbox
                  checked={detailData?.isAutoApprove || false}
                  disabled
                />
                {L("IS_AUTO_APPROVE")}
              </div>
            </div>
          </Col>
        </Row>
        <Row gutter={[24, 0]}>
          <Col span={24}>
            {renderField(L("DESCRIPTON"), detailData?.dienGiai)}
          </Col>
        </Row>
      </Card>

      {isShowApplicationSection && (
        <Card className="mt-2">
          <ApplicationSection
            maDA={detailData.maDA || undefined}
            dsSan={JSON.parse(detailData?.dsSan || "[]")}
            dsKhu={JSON.parse(detailData?.dsKhu || "[]")}
            dsCan={JSON.parse(detailData?.dsCan || "[]")}
            isEdit={false}
          />
        </Card>
      )}
    </div>
  )
}

export default PolicyInfoTab
