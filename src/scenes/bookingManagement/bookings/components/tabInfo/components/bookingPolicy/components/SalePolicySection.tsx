import React from "react"
import { Col, Form, Row, Select } from "antd"
import { useWatch } from "antd/es/form/Form"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { formatNumber } from "@lib/helper"

interface Props {
  bankSupports: any[]       // từ GetBankSupports — chương trình vay & HTLS
  paymentCases: any[]       // từ GetPaymentCases — tiến độ thanh toán
  disabled: boolean
  form: any
  unitPrice?: number
}

const SalePolicySection: React.FC<Props> = ({
  bankSupports,
  paymentCases,
  disabled,
  form,
  unitPrice,
}) => {
  const formUnitPrice = useWatch(["unit", "price"], form)
  const priceToDisplay = unitPrice ?? formUnitPrice ?? 0

  return (
    <div  >


      <Row gutter={[16, 8]} align="middle">
        {/* 1. Chương trình vay & HTLS */}
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={L("BOOKING_DETAIL_LOAN_PROGRAM_LABEL") || "Chương trình vay & HTLS"}
            name="loanProgramId"
            style={{ marginBottom: 0 }}
            {...AppConsts.formVerticalLayout}
          >
            <Select
              placeholder={L("BOOKING_DETAIL_LOAN_PROGRAM_PLACEHOLDER") || "Chọn chương trình vay & HTLS"}
              disabled={disabled}
              allowClear
              options={(bankSupports || []).map((p: any) => ({
                label: p.name ?? p.bankName ?? p.description,
                value: p.id ?? p.code,
              }))}
            />
          </Form.Item>
        </Col>

        {/* 2. Tiến độ thanh toán */}
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={L("BOOKING_DETAIL_PAYMENT_SCHEDULE") || "Tiến độ thanh toán"}
            name="paymentCaseId"
            style={{ marginBottom: 0 }}
            {...AppConsts.formVerticalLayout}
          >
            <Select
              placeholder={L("BOOKING_DETAIL_PAYMENT_SCHEDULE_PLACEHOLDER") || "Chọn tiến độ thanh toán"}
              disabled={disabled}
              allowClear
              options={(paymentCases || []).map((p: any) => ({
                label: p.name ?? p.description,
                value: p.id ?? p.code,
              }))}
            />
          </Form.Item>
        </Col>

        {/* 3. Giá niêm yết sản phẩm */}
        <Col xs={24} sm={12} md={8}>
          <Form.Item
            label={L("LIST_PRICE_PRODUCT") || "Giá niêm yết sản phẩm"}
            style={{ marginBottom: 0 }}
            {...AppConsts.formVerticalLayout}
          >
            <div
              style={{
                background: "#f8f9fa",
                border: "1px solid #d9d9d9",
                borderRadius: 6,
                padding: "0px 12px",
                height: 30,
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                fontSize: 14,
                fontWeight: 700,
                color: "#b32424",
              }}
            >
              {priceToDisplay ? `${formatNumber(priceToDisplay)} đ` : "–"}
            </div>
          </Form.Item>
        </Col>
      </Row>
    </div>
  )
}

export default SalePolicySection
