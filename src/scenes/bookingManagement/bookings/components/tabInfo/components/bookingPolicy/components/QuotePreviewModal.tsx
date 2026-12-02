import {
  CloseOutlined,
  FilePdfOutlined,
  PrinterFilled,
} from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import { formatNumber } from "@lib/helper"
import { Button, Modal, Table } from "antd"
import type { ColumnsType } from "antd/es/table"
import dayjs from "dayjs"
import React, { useRef, useState } from "react"
import generatePDF from "react-to-pdf"
import ReactToPrint from "react-to-print"

interface Props {
  visible: boolean
  onCancel: () => void
  detailData: any
  /** Danh sách customer từ form khi tạo mới (form field "createCustomers") */
  formCreateCustomers?: any[]
  /** true khi đang tạo mới booking (chưa có id) */
  isNew?: boolean
  unitData: any
  calcResult: any
  paymentSchedules: any[]
  fullUnitCode: any
  bookingDate: any
  selectedPromotions: any[]
}

const QuotePreviewModal: React.FC<Props> = ({
  visible,
  onCancel,
  detailData,
  formCreateCustomers = [],
  isNew = false,
  unitData,
  calcResult,
  paymentSchedules,
  fullUnitCode,
  bookingDate,
  selectedPromotions,
}) => {
  const printRef = useRef<HTMLDivElement>(null)
  const [pdfLoading, setPdfLoading] = useState(false)

  // ── Derived values ───────────────────────────────────────────
  const totalUnitValue = calcResult?.totalPriceSale
  const afterDiscountValue = calcResult?.totalValueAfterPromotion

  // Customer name: khi tạo mới lấy từ formCreateCustomers, khi edit lấy từ detailData
  // createCustomers shape: { name, phoneNumber, emailAddress, customer, ... }
  const customerName = isNew
    ? formCreateCustomers?.[0]?.name ?? "–"
    : detailData?.customers?.[0]?.customer?.fullName ??
    detailData?.customers?.[0]?.fullName ??
    "–"
  const unitName = unitData?.fullUnitCode ?? fullUnitCode ?? "–"

  // Booking code: khi tạo mới chưa có, hiển thị placeholder
  const docName = isNew
    ? unitName + "_" + customerName
    : "booking_" +
    (detailData?.bookingCode ?? detailData?.code ?? detailData?.id ?? "–")

  // Unit & project: ưu tiên form (unitData), fallback detailData
  const projectName =
    unitData?.project?.projectName ??
    detailData?.unit?.project?.projectName ??
    "–"

  const formattedDate = bookingDate
    ? dayjs(bookingDate).format("DD/MM/YYYY")
    : dayjs().format("DD/MM/YYYY")

  const usedPromotions = (selectedPromotions || []).filter((p: any) => p)

  // ── Payment schedule table ───────────────────────────────────
  const scheduleData = (paymentSchedules || []).map((item, i) => ({
    ...item,
    _rowKey: item.id ?? `row-${i}`,
  }))

  const scheduleTotalRatioKH = scheduleData.reduce(
    (acc, item) => acc + (item.paymentRate ?? 0),
    0
  )
  const scheduleTotalAmountKH = scheduleData.reduce(
    (acc, item) => acc + (item.amount ?? 0),
    0
  )
  const scheduleTotalRatioNH = scheduleData.reduce(
    (acc, item) => acc + (item.maintenanceRate ?? 0),
    0
  )
  const scheduleTotalAmountNH = scheduleData.reduce(
    (acc, item) => acc + (item.maintenanceFee ?? 0),
    0
  )

  const scheduleColumns: ColumnsType<any> = [
    {
      title: L("BOOKING_DETAIL_PAYMENT_COL_BATCH"),
      dataIndex: "phase",
      key: "phase",
      width: 60,
    },
    {
      title: L("BOOKING_DETAIL_PAYMENT_CATEGORY_NAME"),
      key: "paymentCategory",
      render: (_: any, record: any) =>
        record.paymentCategoryName ?? record.note ?? "–",
    },
    {
      title: L("BOOKING_DETAIL_PAYMENT_RATE"),
      key: "paymentRate",
      align: "right",
      width: 60,
      render: (_: any, record: any) =>
        record.paymentRate != null ? `${record.paymentRate}%` : "–",
    },
    {
      title: L("BOOKING_DETAIL_PAYMENT_COL_AMOUNT"),
      key: "amount",
      align: "right",
      width: 130,
      render: (_: any, record: any) =>
        record.amount != null ? (
          <span style={{ fontWeight: 500 }}>{formatNumber(record.amount)}</span>
        ) : (
          "–"
        ),
    },
    {
      title: L("BOOKING_DETAIL_MAINTENANCE_RATE"),
      key: "maintenanceRate",
      align: "right",
      width: 60,
      render: (_: any, record: any) =>
        record.maintenanceRate != null ? `${record.maintenanceRate}%` : "–",
    },
    {
      title: L("BOOKING_DETAIL_MAINTENANCE_AMOUNT"),
      key: "maintenanceFee",
      align: "right",
      width: 130,
      render: (_: any, record: any) =>
        record.maintenanceFee != null ? (
          <span style={{ fontWeight: 500 }}>
            {formatNumber(record.maintenanceFee)}
          </span>
        ) : (
          "–"
        ),
    },
    {
      title: L("BOOKING_DETAIL_PAYMENT_COL_NOTE"),
      key: "description",
      render: (_: any, record: any) =>
        record.description ? (
          <span style={{ color: "#8c8c8c" }}>{record.description}</span>
        ) : (
          "–"
        ),
    },
  ]

  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      title={
        <div className="qpm-title-bar">
          <span className="qpm-title-text">
            {L("BOOKING_QUOTE_MODAL_TITLE")}
          </span>
        </div>
      }
      closeIcon={<CloseOutlined style={{ color: "#fff" }} />}
      footer={
        <div className="qpm-footer">
          <div className="qpm-footer-price">
            {L("BOOKING_QUOTE_VALUE_AFTER_DISCOUNT")}:&nbsp;
            <strong>{formatNumber(afterDiscountValue)} đ</strong>
          </div>
          <div className="qpm-footer-actions">
            <ReactToPrint
              trigger={() => (
                <Button type="primary" icon={<PrinterFilled />}>
                  {L("BOOKING_QUOTE_PRINT")}
                </Button>
              )}
              content={() => printRef.current}
              documentTitle={`BaoGia_${docName}`}
              removeAfterPrint
            />
            <Button
              type="primary"
              icon={<FilePdfOutlined />}
              loading={pdfLoading}
              onClick={async () => {
                const el = printRef.current
                if (!el) return
                setPdfLoading(true)
                await new Promise((r) => setTimeout(r, 1000))
                // Đo kích thước thực tế của nội dung (px -> mm, 1px ≈ 0.264583mm)
                const pxToMm = 0.264583
                const margin = 0 // mm
                const widthMm = el.scrollWidth * pxToMm + margin * 2
                const heightMm = el.scrollHeight * pxToMm + margin * 2 + 10
                await generatePDF(printRef, {
                  filename: `BaoGia_${docName}.pdf`,
                  page: { margin, format: [widthMm, heightMm] },
                })
                setPdfLoading(false)
              }}
            >
              {L("BOOKING_QUOTE_EXPORT_PDF")}
            </Button>
            <Button onClick={onCancel}>{L("BTN_CANCEL")}</Button>
          </div>
        </div>
      }
      width={860}
      style={{ top: 16 }}
      destroyOnClose
      maskClosable={false}
      className="quote-preview-modal"
    >
      {/* ── Preview card ──────────────────────────────────────── */}
      <div className="qpm-preview-wrap">
        <div className="qpm-preview-card">
          <div className="qpm-preview-card-header">
            <span className="qpm-preview-card-label">
              Preview • {L("BOOKING_QUOTE_MODAL_TITLE")}
            </span>
            <span className="qpm-preview-card-auto">
              {L("BOOKING_QUOTE_MODAL_SUBTITLE")}
            </span>
          </div>
          <div className="qpm-preview-card-body">
            {/* ── Printable page ────────────────────────────────── */}
            <div ref={printRef} className="quote-print-area qpm-page">
              {/* Logo + Title */}
              <div className="qpp-header">
                <img
                  src="/assets/images/vertical-logo.png"
                  alt="logo"
                  className="qpp-logo"
                  onError={(e) => {
                    ; (e.target as HTMLImageElement).style.display = "none"
                  }}
                />
                <div className="qpp-main-title">
                  {L("BOOKING_QUOTE_DOC_TITLE")}
                </div>
                <div className="qpp-project-name">{projectName}</div>
                <div className="qpp-doc-note">
                  {L("BOOKING_QUOTE_DOC_NOTE")}
                </div>
              </div>

              {/* Meta */}
              <table className="qpp-meta-table">
                <tbody>
                  <tr>
                    <td className="qpp-meta-label">
                      {L("BOOKING_QUOTE_DATE")}
                    </td>
                    <td className="qpp-meta-value">{formattedDate}</td>
                  </tr>
                  <tr>
                    <td className="qpp-meta-label">
                      {L("BOOKING_QUOTE_CUSTOMER")}
                    </td>
                    <td className="qpp-meta-value">{customerName}</td>
                  </tr>
                  <tr>
                    <td className="qpp-meta-label">
                      {L("BOOKING_QUOTE_CODE")}
                    </td>
                    <td className="qpp-meta-value">{unitName}</td>
                  </tr>
                </tbody>
              </table>

              {/* Intro text */}
              <p className="qpp-intro">
                {L("BOOKING_QUOTE_INTRO_TEXT_{0}", projectName)}
              </p>

              {/* ── I. Thông tin sản phẩm ────────────────────────── */}
              <div className="qpp-section-title">
                I. {L("BOOKING_QUOTE_SECTION_PRODUCT")}
              </div>
              <table className="qpp-product-table">
                <thead>
                  <tr>
                    <th>{L("BOOKING_DETAIL_ZONE")}</th>
                    <th>{L("BOOKING_DETAIL_ZONE_SIZE")}</th>
                    <th>{L("BOOKING_DETAIL_CONTRUCTION_SIZE")}</th>
                    <th>{L("STATUS")}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{unitData?.towerName}</td>
                    <td>{unitData?.dienTichKV ?? "–"}</td>
                    <td>{unitData?.constructionSize ?? "–"}</td>
                    <td>{L("LEGAL_STATUS_LURC")}</td>
                  </tr>
                </tbody>
              </table>
              <div className="qpp-price-label-row">
                <span>
                  {L("BOOKING_UNIT_PRICE_BEFORE_DISCOUNT")} (
                  {L("VAT_NOT_MANTENANCE_FEE")})
                </span>
                <span className="qpp-price-value">
                  {formatNumber(totalUnitValue)} đ
                </span>
              </div>

              {/* ── II. Chiết khấu ưu đãi ────────────────────────── */}
              {usedPromotions.length > 0 && (
                <>
                  <div className="qpp-section-title">
                    II. {L("BOOKING_QUOTE_SECTION_DISCOUNT")}
                  </div>
                  <table className="qpp-promo-table">
                    <tbody>
                      {usedPromotions.map((p: any, index: number) => (
                        <tr key={p.id ?? index}>
                          <td className="qpp-promo-name">
                            {index + 1}.{" "}
                            {p.programName ?? p.promotionName ?? "–"}
                          </td>
                          <td className="qpp-promo-val">
                            {p.cashAmount != null && p.cashAmount !== 0 ? (
                              <span className="qpp-val-discount">
                                -{formatNumber(p.cashAmount)}
                              </span>
                            ) : p.discountRate != null &&
                              p.discountRate !== 0 ? (
                              <span className="qpp-val-discount">
                                -{p.discountRate}%
                              </span>
                            ) : (
                              <span className="qpp-val-apply">
                                {L("BOOKING_QUOTE_APPLIED")}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="qpp-total-bar">
                    <span>
                      {L("BOOKING_QUOTE_VALUE_AFTER_DISCOUNT")} (
                      {L("VAT_NOT_MANTENANCE_FEE")})
                    </span>
                    <span className="qpp-total-val">
                      {formatNumber(afterDiscountValue)} đ
                    </span>
                  </div>
                </>
              )}

              {/* ── III. Tiến độ thanh toán ───────────────────────── */}
              {scheduleData.length > 0 && (
                <>
                  <div className="qpp-section-title">
                    {usedPromotions.length > 0 ? "III" : "II"}.{" "}
                    {L("BOOKING_DETAIL_PAYMENT_SCHEDULE_SECTION_TITLE")} (TĐTT
                    VAY)
                  </div>
                  <Table
                    rowKey="_rowKey"
                    columns={scheduleColumns}
                    dataSource={scheduleData}
                    size="small"
                    bordered
                    pagination={false}
                    className="qpp-schedule-table"
                    locale={{ emptyText: L("NO_DATA") }}
                    summary={() =>
                      scheduleData.length > 0 ? (
                        <Table.Summary.Row>
                          <Table.Summary.Cell
                            index={0}
                            colSpan={2}
                            className="qpp-summary-cell"
                          >
                            {L("BOOKING_DETAIL_PAYMENT_TOTAL")}
                          </Table.Summary.Cell>
                          <Table.Summary.Cell
                            index={2}
                            align="right"
                            className="qpp-summary-cell"
                          >
                            {scheduleTotalRatioKH > 0
                              ? `${scheduleTotalRatioKH}%`
                              : "–"}
                          </Table.Summary.Cell>
                          <Table.Summary.Cell
                            index={3}
                            align="right"
                            className="qpp-summary-cell"
                          >
                            {scheduleTotalAmountKH > 0
                              ? formatNumber(scheduleTotalAmountKH)
                              : "–"}
                          </Table.Summary.Cell>
                          <Table.Summary.Cell
                            index={4}
                            align="right"
                            className="qpp-summary-cell"
                          >
                            {scheduleTotalRatioNH > 0
                              ? `${scheduleTotalRatioNH}%`
                              : "–"}
                          </Table.Summary.Cell>
                          <Table.Summary.Cell
                            index={5}
                            align="right"
                            className="qpp-summary-cell"
                          >
                            {scheduleTotalAmountNH > 0
                              ? formatNumber(scheduleTotalAmountNH)
                              : "–"}
                          </Table.Summary.Cell>
                          <Table.Summary.Cell
                            index={6}
                            className="qpp-summary-cell"
                          />
                        </Table.Summary.Row>
                      ) : null
                    }
                  />
                </>
              )}

              {/* ── GHI CHÚ ──────────────────────────────────────── */}
              <div className="qpp-note-section">
                <div className="qpp-note-title">
                  {L("BOOKING_QUOTE_NOTE_TITLE")}
                </div>
                <ul className="qpp-note-list">
                  <li>{L("BOOKING_QUOTE_NOTE_1")}</li>
                  <li>{L("BOOKING_QUOTE_NOTE_2")}</li>
                  <li>{L("BOOKING_QUOTE_NOTE_3")}</li>
                  <li>{L("BOOKING_QUOTE_NOTE_4")}</li>
                  <li>{L("BOOKING_QUOTE_NOTE_5")}</li>
                </ul>
              </div>

              <p className="qpp-closing">
                {L("BOOKING_QUOTE_CLOSING_{0}", projectName)}
              </p>
              <p className="qpp-regards">{L("BOOKING_QUOTE_REGARDS")}</p>
            </div>
          </div>
          {/* qpm-preview-card-body */}
        </div>
        {/* qpm-preview-card */}
      </div>
      {/* qpm-preview-wrap */}
    </Modal>
  )
}

export default QuotePreviewModal
