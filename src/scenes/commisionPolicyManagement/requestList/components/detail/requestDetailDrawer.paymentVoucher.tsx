import DataTable from "@components/DataTable"
import { Table } from "antd"
import { ColumnsType } from "antd/es/table"
import moment from "moment"
import React from "react"
import { useGetApiServicesAppCommissionRequestGetPayments } from "../../../../../api/commission-request/commission-request"
import { L } from "../../../../../lib/abpUtility"

type Props = {
  requestId?: number
}

const RequestDetailPaymentVoucher: React.FC<Props> = ({ requestId }) => {
  const {
    data: paymentData,
    isLoading,
    refetch,
  } = useGetApiServicesAppCommissionRequestGetPayments(
    { requestId },
    { query: { enabled: !!requestId } }
  )

  const voucherData = paymentData?.result || []

  const columns: ColumnsType<any> = [
    {
      title: L("VOUCHER_DOCUMENT_NUMBER") || "Số chứng từ",
      dataIndex: "code",
      key: "code",
      render: (text) => (
        <span style={{ color: "#3B82F6", cursor: "pointer" }}>
          {text || "-"}
        </span>
      ),
    },
    {
      title: L("VOUCHER_DOCUMENT_DATE") || "Ngày chứng từ",
      dataIndex: "datePayment",
      key: "datePayment",
      render: (date: string) =>
        date ? moment(date).format("DD/MM/YYYY") : "-",
    },
    {
      title: L("VOUCHER_NUMBER") || "Số hóa đơn",
      dataIndex: "originalVoucher",
      key: "originalVoucher",
      render: (text) => text || "-",
    },
    {
      title: L("VOUCHER_AMOUNT") || "Số tiền",
      dataIndex: "amountPayment",
      key: "amountPayment",
      align: "right",
      render: (value) => value?.toLocaleString("vi-VN") || "0",
    },
    {
      title: L("VOUCHER_VAT_AMOUNT") || "Tiền VAT",
      dataIndex: "amountVAT",
      key: "amountVAT",
      align: "right",
      render: (value) => value?.toLocaleString("vi-VN") || "0",
    },
    {
      title: L("VOUCHER_TOTAL_AMOUNT") || "Tổng tiền (Gồm VAT)",
      dataIndex: "totalPayment",
      key: "totalPayment",
      align: "right",
      render: (value) => value?.toLocaleString("vi-VN") || "0",
    },
    {
      title: L("VOUCHER_DESCRIPTION") || "Diễn giải",
      dataIndex: "description",
      key: "description",
      render: (text) => text || "-",
    },
    {
      title: L("AGENT_NAME") || "Sàn",
      dataIndex: "vendorName",
      key: "vendorName",
      render: (text) => text || "-",
    },
  ]

  return (
    <>
      <DataTable
        onRefresh={refetch}
        multiActionComponent={
          <div className="flex items-center justify-between w-full gap-4">
            <h4 className="font-bold mb-1 mt-1 text-primary">
              {L("PAYMENT_VOUCHER_LIST")}
            </h4>
          </div>
        }
      >
        <Table
          columns={columns}
          dataSource={voucherData}
          bordered
          rowKey="id"
          size="small"
          loading={isLoading}
          pagination={false}
          scroll={{ x: "max-content" }}
        />
      </DataTable>
    </>
  )
}

export default RequestDetailPaymentVoucher
