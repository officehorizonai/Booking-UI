import React from "react"
import { Checkbox, Form, Table } from "antd"
import type { ColumnsType } from "antd/es/table"
import { L } from "@lib/abpUtility"
import { formatNumber, renderDate } from "@lib/helper"
import AppConsts from "@lib/appconst"

interface Props {
  paymentSchedules: any[]
  loading?: boolean
  disabled?: boolean
}

const PaymentScheduleSection: React.FC<Props> = ({ paymentSchedules, loading, disabled }) => {
  const data = (paymentSchedules || []).map((item, i) => ({
    ...item,
    _index: i,
    _rowKey: `row-${i}`,
  }))

  const totalPaymentRate = data.reduce((acc, item) => acc + (item.paymentRate ?? 0), 0)
  const totalPaymentFee = data.reduce((acc, item) => acc + (item.amount ?? 0), 0)
  const totalMaintenanceRate = data.reduce((acc, item) => acc + (item.maintenanceRate ?? 0), 0)
  const totalMaintenanceFee = data.reduce((acc, item) => acc + (item.maintenanceFee ?? 0), 0)
  const totalAmount = data.reduce((acc, item) => acc + (item.totalAmount ?? 0), 0)

  const columns: ColumnsType<any> = [
    {
      title: L("BOOKING_DETAIL_PAYMENT_COL_BATCH"),
      key: "phase",
      dataIndex: "phase",
      width: 70,
      render: (phase: any) => (
        <span>
          {phase}
        </span>
      ),
    },
    {
      title: L("BOOKING_DETAIL_PAYMENT_CATEGORY_NAME"),
      key: "paymentCategoryName",
      width: 180,
      render: (_: any, record: any) =>
        record?.paymentCategoryName ?? "–",
    }, {
      title: L("BOOKING_DETAIL_PAYMENT_DATE"),
      key: "paymentDate",
      width: 120,
      render: (_: any, record: any) =>
        record?.paymentDate ? renderDate(record.paymentDate) : "–",
    },
    {
      title: L("BOOKING_DETAIL_PAYMENT_METHOD_NAME"),
      key: "paymentMethodName",
      width: 120,
      render: (_: any, record: any) =>
        record?.paymentMethodName ?? "–",
    },
    {
      title: L("BOOKING_DETAIL_PAYMENT_RATE"),
      key: "paymentRate",
      align: "right",
      width: 90,
      render: (_: any, record: any) =>
        record.paymentRate != null ? `${record.paymentRate}%` : "–",
    },
    {
      title: L("BOOKING_DETAIL_PAYMENT_COL_AMOUNT"),
      key: "amount",
      align: "right",
      width: 170,
      render: (_: any, record: any) =>
        record.amount != null ? (
          <span style={{ fontWeight: 500 }}>
            {formatNumber(record.amount)}
          </span>
        ) : (
          "–"
        ),
    },
    {
      title: L("BOOKING_DETAIL_MAINTENANCE_RATE"),
      key: "maintenanceRate",
      align: "right",
      width: 90,
      render: (_: any, record: any) =>
        record.maintenanceRate != null ? `${record.maintenanceRate}%` : "–",
    },
    {
      title: L("BOOKING_DETAIL_MAINTENANCE_AMOUNT"),
      key: "maintenanceFee",
      align: "right",
      width: 170,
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
      title: L("BOOKING_DETAIL_TOTAL_AMOUNT"),
      key: "totalAmount",
      align: "right",
      width: 170,
      render: (_: any, record: any) =>
        record.maintenanceFee != null ? (
          <span style={{ fontWeight: 500 }}>
            {formatNumber(record.totalAmount)}
          </span>
        ) : (
          "–"
        ),
    },
    {
      title: L("BOOKING_DETAIL_PAYMENT_COL_NOTE"),
      key: "description",
      width: 160,
      render: (_: any, record: any) => (
        <span style={{ color: "#8c8c8c" }}>{record.description ?? "–"}</span>
      ),
    },
  ]

  const summary = () =>
    data.length > 0 ? (
      <Table.Summary.Row style={{ fontWeight: 700, background: '#eec9c354' }} className="color-primary ">
        <Table.Summary.Cell index={0} colSpan={3} />
        <Table.Summary.Cell index={0}>
          {L("BOOKING_DETAIL_PAYMENT_TOTAL")}
        </Table.Summary.Cell>
        <Table.Summary.Cell index={2} align="right">
          {totalPaymentRate}%
        </Table.Summary.Cell>
        <Table.Summary.Cell index={3} align="right">
          {formatNumber(totalPaymentFee)}
        </Table.Summary.Cell>
        <Table.Summary.Cell index={2} align="right">
          {totalMaintenanceRate}%
        </Table.Summary.Cell>
        <Table.Summary.Cell index={3} align="right">
          {formatNumber(totalMaintenanceFee)}
        </Table.Summary.Cell>
        <Table.Summary.Cell index={3} align="right">
          {formatNumber(totalAmount)}
        </Table.Summary.Cell>
        <Table.Summary.Cell index={4} />
      </Table.Summary.Row>
    ) : null

  return (
    <div className="booking-policy-section">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <div className="booking-policy-section-title" style={{ margin: 0 }}>
          {L("BOOKING_DETAIL_PAYMENT_SCHEDULE_SECTION_TITLE") || "Tiến Độ Thanh Toán"}
        </div>

        <Form.Item
          name="promotionRounding"
          valuePropName="checked"
          style={{ marginBottom: 0, flex: 1, textAlign: "right" }}
          initialValue={true}
          {...AppConsts.formVerticalLayout}
        >
          <Checkbox disabled={disabled}>
            {L("PROMOTION_ROUND") || "Làm tròn đến hàng triệu"}
          </Checkbox>
        </Form.Item>
      </div>

      <Table
        rowKey="_rowKey"
        columns={columns}
        dataSource={data}
        size="small"
        pagination={false}
        loading={loading}
        summary={summary}
        className="w-100"
        locale={{ emptyText: L("NO_DATA") }}
        scroll={{ x: true }}
      />
    </div>
  )
}

export default PaymentScheduleSection
