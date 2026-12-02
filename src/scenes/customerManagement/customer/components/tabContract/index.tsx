import * as React from "react"
import { useState, useEffect } from "react"
import { inject, observer } from "mobx-react"
import { Table } from "antd"
// import FileUploadWrap from "@components/FileUpload/FileUploadCRM";
import withRouter from "@components/Layout/Router/withRouter"
import InquiryStore from "@stores/communication/inquiryStore"
import Stores from "@stores/storeIdentifier"
import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import contractService from "@services/contract/contractService"
import { PagedResultDto } from "@services/dto/pagedResultDto"
import { formatNumber, renderDate } from "@lib/helper"
const { align } = AppConsts
export interface IActivityProps {
  customerId: any
  inquiryStore: InquiryStore
  tabKey?: any
  tabSelected?: any
}

const TabContract: React.FC<IActivityProps> = ({
  customerId,

  tabSelected,
  ...props
}) => {
  const [maxResultCount, setMaxResultCount] = useState(10)
  const [skipCount, setSkipCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<PagedResultDto<any>>({
    items: [],
    totalCount: 0,
  })

  const handleTableChange = (pagination: any) => {
    setSkipCount((pagination.current - 1) * maxResultCount)
    setMaxResultCount(pagination.pageSize)
    getAll()
  }

  useEffect(() => {
    if (tabSelected === props.tabKey) {
      getAll()
    }
  }, [customerId, tabSelected])

  const getAll = async () => {
    setLoading(true)
    await contractService
      .getAll({
        isActive: true,
        customerId,
        maxResultCount,
        skipCount,
      })
      .then((res) => {
        setLoading(false)
        setData(res)
      })
  }

  const columns = [
    {
      title: L("CONTRACT_CONTRACT_NUMBER"),
      dataIndex: "code",
      ellipsis: false,
      key: "code",
      render: (code) => <>{code}</>,
    },
    {
      title: L("CONTRACT_PROJECT"),
      dataIndex: "project",
      ellipsis: false,
      key: "project",
      render: (_, record) => <>{record?.unit?.project?.projectName}</>,
    },
    {
      title: L("CONTRACT_UNIT_NO"),
      dataIndex: "unit",
      ellipsis: false,
      key: "unit",
      render: (unit) => <>{unit?.unitName}</>,
    },
    {
      title: L("CONTRACT_VALUE"),
      dataIndex: "totalAmount",
      ellipsis: false,
      key: "totalAmount",
      render: (totalAmount) => <>{formatNumber(totalAmount)}</>,
    },
    {
      title: L("CONTRACT_PAYMENT_SCHEDULE"),
      dataIndex: "paymentSchedule",
      ellipsis: false,
      key: "contractValue",
      render: (paymentSchedule) => <>{"Chưa có"}</>,
    },
    {
      title: L("CONTRACT_REMAINING_VALUE"),
      dataIndex: "remainingAmount",
      ellipsis: false,
      key: "remainingAmount",
      render: (remainingAmount) => <>{formatNumber(remainingAmount)}</>,
    },
    {
      title: L("CONTRACT_BUSINESS_EMPLOYEE"),
      dataIndex: "businessEmployee",
      ellipsis: true,
      key: "businessEmployee",
      render: (businessEmployee) => <>{businessEmployee}</>,
    },
  ]
  const columnsExpand = [
    {
      title: L("CONTRACT_EXPAND_INDEX"),
      dataIndex: "index",
      ellipsis: false,
      key: "index",
      render: (_, record, index) => <>{index}</>,
    },
    {
      title: L("CONTRACT_EXPAND_BATCH"),
      dataIndex: "batch",
      ellipsis: false,
      key: "batch",
      render: (batch) => <>{batch}</>,
    },
    {
      title: L("CONTRACT_EXPAND_DESCRIPTION"),
      dataIndex: "description",
      ellipsis: false,
      key: "description",
      render: (description) => <>{description}</>,
    },
    {
      title: L("CONTRACT_EXPAND_PERCENTAGE"),
      dataIndex: "paymentPercentage",
      ellipsis: false,
      key: "paymentPercentage",
      render: (value) => <>{value}</>,
    },
    {
      title: L("CONTRACT_EXPAND_EXPIRIED_DATE"),
      dataIndex: "expiredDate",
      ellipsis: false,
      align: align.center,
      key: "expiredDate",
      render: renderDate,
    },
    {
      title: L("CONTRACT_EXPAND_VALUE"),
      dataIndex: "totalAmount",
      ellipsis: false,
      key: "totalAmount",
      render: (value) => <>{formatNumber(value)}</>,
    },
    {
      title: L("CONTRACT_EXPAND_PAID_AMOUNT"),
      dataIndex: "paidAmount",
      ellipsis: false,
      key: "paidAmount",
      render: (value) => <>{formatNumber(value)}</>,
    },
    {
      title: L("CONTRACT_EXPAND_REMAINING_AMOUNT"),
      dataIndex: "remainingAmount",
      ellipsis: false,
      key: "remainingAmount",
      render: (value) => <>{formatNumber(value)}</>,
    },
    {
      title: L("CONTRACT_EXPAND_PAYMENT_STATUS"),
      dataIndex: "paymentStatus",
      ellipsis: false,
      align: align.center,
      key: "paymentStatus",
      render: (paymentStatus) => <>{paymentStatus}</>,
    },
  ]
  return (
    <>
      <DataTable
        onRefresh={getAll}
        pagination={{
          pageSize: maxResultCount,
          total: data.totalCount ?? 0,
          onChange: handleTableChange,
        }}
      >
        <Table
          rowKey="id"
          columns={columns}
          pagination={false}
          loading={loading}
          dataSource={data.items ?? []}
          scroll={{
            x: "fit-content",
            scrollToFirstRowOnChange: true,
          }}
          expandable={{
            expandedRowRender: (record) => (
              <div className="full-width expand-table">
                <Table
                  size="small"
                  rowKey="id"
                  dataSource={record.paymentSchedules ?? []}
                  pagination={false}
                  columns={columnsExpand}
                />
              </div>
            ),
            rowExpandable: (record) => (record?.id ? true : false),
          }}
        />
      </DataTable>
    </>
  )
}

export default inject(Stores.InquiryStore)(observer(withRouter(TabContract)))
