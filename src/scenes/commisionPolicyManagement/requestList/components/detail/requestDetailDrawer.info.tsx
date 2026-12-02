import { appPermissions } from "@lib/appconst"
import { formatNumber } from "@lib/helper"
import { Card, Col, Row } from "antd"
import moment from "moment"
import React from "react"
import { SDJCRMApplicationCommissionCommissionRequestDto } from "src/api/model"
import { L, isGranted } from "src/lib/abpUtility"

type Props = {
  requestData?: SDJCRMApplicationCommissionCommissionRequestDto
}

const RequestDetailInfo: React.FC<Props> = ({ requestData }) => {
  const hasCommissionReadPermission = isGranted(appPermissions.commission.read)

  const renderField = (label: string, value: any) => (
    <div style={{ marginBottom: "16px" }}>
      <div style={{ fontSize: "13px", color: "#64748B", marginBottom: "4px" }}>
        {label}
      </div>
      <div>{value !== null && value !== undefined ? value : "-"}</div>
    </div>
  )

  const formatDate = (date?: string | null) => {
    return date ? moment(date).format("DD/MM/YYYY") : "-"
  }

  return (
    <Card>
      <Row gutter={[24, 0]}>
        <Col span={6}>
          {renderField(L("REQUEST_NUMBER"), requestData?.code)}
        </Col>
        <Col span={6}>{renderField(L("TITLE"), requestData?.name)}</Col>
        <Col span={6}>{renderField("PO/PR SAP", requestData?.codeSAP)}</Col>
        <Col span={6}>
          {renderField(
            L("VAT_RATE"),
            requestData?.rateVAT !== null && requestData?.rateVAT !== undefined
              ? `${requestData.rateVAT}%`
              : "-"
          )}
        </Col>
      </Row>
      <Row gutter={[24, 0]}>
        <Col span={6}>
          {renderField(L("COMMISSION_POLICY"), requestData?.commissionName)}
        </Col>
        <Col span={6}>
          {renderField(
            L("BROKERAGE_CONTRACT_NUMBER"),
            requestData?.contractBrokerageNumber
          )}
        </Col>
        <Col span={6}>
          {renderField(
            L("START_DATE"),
            formatDate(requestData?.contractDateFrom)
          )}
        </Col>
        <Col span={6}>
          {renderField(L("END_DATE"), formatDate(requestData?.contractDateTo))}
        </Col>
      </Row>
      {hasCommissionReadPermission && (
        <>
          <Row gutter={[24, 0]}>
            <Col span={6}>{renderField(L("WBS_1"), requestData?.wbS1)}</Col>
            <Col span={6}>
              {renderField(
                L("WBS_1_RATE"),
                requestData?.rateWBS1 !== null &&
                  requestData?.rateWBS1 !== undefined
                  ? `${requestData.rateWBS1}%`
                  : "-"
              )}
            </Col>
            <Col span={6}>{renderField(L("WBS_2"), requestData?.wbS2)}</Col>
            <Col span={6}>
              {renderField(
                L("WBS_2_RATE"),
                requestData?.rateWBS2 !== null &&
                  requestData?.rateWBS2 !== undefined
                  ? `${requestData.rateWBS2}%`
                  : "-"
              )}
            </Col>
          </Row>
          <Row gutter={[24, 0]}>
            <Col span={6}>{renderField(L("WBS_3"), requestData?.wbS3)}</Col>
            <Col span={6}>
              {renderField(
                L("WBS_3_RATE"),
                requestData?.rateWBS3 !== null &&
                  requestData?.rateWBS3 !== undefined
                  ? `${requestData.rateWBS3}%`
                  : "-"
              )}
            </Col>
            <Col span={6}>
              {renderField(L("AGENT_NAME"), requestData?.agentName || "-")}
            </Col>
          </Row>
        </>
      )}
      {!hasCommissionReadPermission && (
        <Row gutter={[24, 0]}>
          <Col span={6}>
            {renderField(L("AGENT_NAME"), requestData?.agentName || "-")}
          </Col>
        </Row>
      )}
      <Row gutter={[24, 0]}>
        <Col span={6}>
          {renderField(
            L("TOTAL_COMMISSION_INCLUDE_VAT"),
            requestData?.totalPromotion
              ? formatNumber(requestData?.totalPromotion)
              : "-"
          )}
        </Col>
        <Col span={6}>
          {renderField(
            L("TOTAL_COMMISSION_EXCLUDE_VAT"),
            requestData?.totalExcludeVAT
              ? formatNumber(requestData?.totalExcludeVAT)
              : "-"
          )}
        </Col>
        <Col span={6}>
          {renderField(
            L("AMOUNT_VAT"),
            requestData?.amountVAT ? formatNumber(requestData?.amountVAT) : "-"
          )}
        </Col>
        <Col span={6}>
          {renderField(
            L("TOTAL_PAID"),
            requestData?.totalPaid ? formatNumber(requestData?.totalPaid) : "-"
          )}
        </Col>
      </Row>
      <Row gutter={[24, 0]}>
        <Col span={6}>
          {renderField(
            L("TOTAL_LEFT"),
            requestData?.totalLeft ? formatNumber(requestData?.totalLeft) : "-"
          )}
        </Col>
      </Row>
      <Row gutter={[24, 0]}>
        <Col span={24}>
          {renderField(L("DESCRIPTION"), requestData?.description)}
        </Col>
      </Row>
    </Card>
  )
}

export default RequestDetailInfo
