import { FileTextOutlined } from "@ant-design/icons"
import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import { Button, Table } from "antd"
import moment from "moment"
import React from "react"
import { useGetApiServicesAppCommissionRequestGetHistories } from "../../../../../api/commission-request/commission-request"

type Props = {
  requestData?: any
}

const RequestDetailHistory: React.FC<Props> = ({ requestData }) => {
  const { data: historyResponse, isLoading } =
    useGetApiServicesAppCommissionRequestGetHistories(
      { requestId: requestData?.id },
      { query: { enabled: !!requestData?.id } }
    )

  const historyData = historyResponse?.result || []

  const columns = [
    {
      title: L("STT"),
      dataIndex: "stt",
      key: "stt",
      width: 60,
      align: "center" as const,
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: L("DATE") || "Ngày",
      dataIndex: "dateCreate",
      key: "dateCreate",
      width: 150,
      render: (date: string) =>
        date ? moment(date).format("HH:mm DD/MM/YYYY") : "-",
    },
    {
      title: L("STAFF") || "Nhân viên",
      dataIndex: "staffName",
      key: "staffName",
      width: 150,
    },
    {
      title: L("STATUS") || "Trạng thái",
      dataIndex: "statusName",
      key: "statusName",
      width: 200,
      render: (text: string) => text,
    },
    {
      title: L("DESCRIPTION") || "Mô tả",
      dataIndex: "description",
      key: "description",
      width: 200,
      render: (text: string) => text || "-",
    },
    {
      title: L("ACTIVITY") || "Hoạt động",
      dataIndex: "isLink",
      key: "activity",
      width: 120,
      align: "center" as const,
      render: (_: any, record: any) => {
        if (record.isLink && record.linkDoc) {
          return (
            <Button
              type="link"
              icon={<FileTextOutlined />}
              onClick={() => window.open(record.linkDoc, "_blank")}
            />
          )
        }
        return null
      },
    },
  ]

  return (
    <DataTable
      pagination={false}
      multiActionComponent={
        <div className="flex items-center justify-between w-full gap-4">
          <h4 className="font-bold mb-1 mt-1 text-primary">
            {L("REQUEST_DETAIL_HISTORY")}
          </h4>
        </div>
      }
    >
      <Table
        columns={columns}
        dataSource={historyData}
        loading={isLoading}
        pagination={false}
        size="small"
        rowKey="id"
        bordered
        scroll={{ x: "max-content" }}
      />
    </DataTable>
  )
}

export default RequestDetailHistory
