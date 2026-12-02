import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import { renderDateTime } from "@lib/helper"
import { Table } from "antd"
import React, { useEffect, useState } from "react"
import { SDJCRMApplicationCommissionCommissionLSCNResponseDto } from "src/api/model"

type Props = {
  data: SDJCRMApplicationCommissionCommissionLSCNResponseDto[]
}

const RequestHistory: React.FC<Props> = ({ data }) => {
  const [rateTableData, setRateTableData] = useState(data)

  useEffect(() => {
    setRateTableData(data)
  }, [data])

  const rateTableColumns = [
    {
      title: L("STT"),
      dataIndex: "index",
      key: "index",
      width: 60,
      render: (_text: any, _record: any, index: number) => {
        return index + 1
      },
    },
    {
      title: L("REQUEST_HISTORY_DATE"),
      dataIndex: "ngayCN",
      key: "ngayCN",
      width: 60,
      render: renderDateTime,
    },
    {
      title: L("STAFF"),
      dataIndex: "tenNVCN",
      key: "tenNVCN",
      width: 60,
    },
    {
      title: L("EXPLANATION"),
      dataIndex: "dienGiai",
      key: "dienGiai",
      width: 60,
    },
  ]

  return (
    <DataTable
      multiActionComponent={
        <h4 className="font-bold mb-1 mt-1 text-primary">
          {L("TAB_REQUEST_HISTORY")}
        </h4>
      }
      pagination={false}
    >
      <Table
        columns={rateTableColumns}
        dataSource={rateTableData}
        pagination={false}
        size="small"
        rowKey="id"
        bordered
        scroll={{ x: "max-content" }}
      />
    </DataTable>
  )
}

export default RequestHistory
