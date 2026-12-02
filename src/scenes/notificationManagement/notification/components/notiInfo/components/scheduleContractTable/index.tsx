import * as React from "react"
import { useState, useEffect } from "react"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import withRouter from "@components/Layout/Router/withRouter"
import { formatNumber, renderDate, StatusTag } from "@lib/helper"
import _ from "lodash"
import { Button, Table } from "antd"
import DataTable from "@components/DataTable"
import CustomerViewMoreRender from "@components/DataTable/components/customerViewMoreRender"
import {
  BellFilled,
  CaretDownOutlined,
  CaretRightOutlined,
  DeleteOutlined,
} from "@ant-design/icons"

const { align } = AppConsts

export interface IProps {
  onChange?: (value) => void
  value: any
  noticeId: any
  tableData: any
}

const ScheduleContractTable: React.FC<IProps> = ({
  tableData,
  value,
  noticeId,
  ...props
}) => {
  const [dataTable, setDataTable] = useState<any[]>(tableData)
  const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([])
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([])

  useEffect(() => {
    if (!_.isEqual(tableData, dataTable)) {
      setDataTable(tableData)
    }
  }, [tableData])
  useEffect(() => {
    console.log(noticeId)
  }, [noticeId])
  useEffect(() => {
    props.onChange && props.onChange(selectedRowKeys)
  }, [selectedRowKeys])

  const handleExpand = (record, e) => {
    e.stopPropagation()
    const key = record.id
    const newExpandedRowKeys = expandedRowKeys.includes(key)
      ? expandedRowKeys.filter((k) => k !== key)
      : [...expandedRowKeys, key]
    setExpandedRowKeys(newExpandedRowKeys)
  }

  const onSelectChange = (newSelectedRowKeys) => {
    setSelectedRowKeys(newSelectedRowKeys)
  }

  const rowSelection = {
    onChange: onSelectChange,
    selectedRowKeys: selectedRowKeys,
    columnWidth: 20,
  }
  const columns = [
    Table.SELECTION_COLUMN,
    {
      title: L("SCHEDULE_CONTRACT_TABLE_CONTRACT_CODE"),
      dataIndex: "contractCode",
      key: "contractCode",
      render: (text: string, record) => {
        const isExpanded = expandedRowKeys.includes(record.id)
        return (
          <div className="flex items-center gap-2">
            <span
              onClick={(e) => handleExpand(record, e)}
              style={{ cursor: "pointer" }}
            >
              {isExpanded ? <CaretDownOutlined /> : <CaretRightOutlined />}
            </span>
            <span>{text}</span>
          </div>
        )
      },
    },
    {
      title: L("SCHEDULE_CONTRACT_TABLE_CONTRACT_TYPE"),
      dataIndex: "contractType",
      key: "contractType",
      render: (text: string) => <>{text}</>,
    },
    {
      title: L("SCHEDULE_CONTRACT_TABLE_CUSTOMER"),
      dataIndex: "customers",
      key: "customers",
      render: (customers: any) => <>{CustomerViewMoreRender(customers)}</>,
    },
    {
      title: L("SCHEDULE_CONTRACT_TABLE_TOTAL_VALUE"),
      dataIndex: "totalAmount",
      key: "totalAmount",
      align: align.right,
      render: (text: any) => <>{formatNumber(text)}</>,
    },
    {
      title: L("SCHEDULE_CONTRACT_TABLE_PAID_AMOUNT"),
      dataIndex: "paidAmount",
      key: "paidAmount",
      align: align.right,
      render: (text: any) => <>{formatNumber(text)}</>,
    },
    {
      title: L("SCHEDULE_CONTRACT_TABLE_REMAINING_AMOUNT"),
      dataIndex: "remainingAmount",
      key: "remainingAmount",
      align: align.right,
      render: (text: any) => <>{formatNumber(text)}</>,
    },
    {
      title: L("SCHEDULE_CONTRACT_TABLE_ESTIMATED_LATE_PAYMENT"),
      dataIndex: "estimatedLatePayment",
      key: "estimatedLatePayment",
      align: align.right,
      render: (text: any) => <>{formatNumber(text)}</>,
    },
    {
      title: L("SCHEDULE_CONTRACT_TABLE_PAYMENT_STATUS"),
      dataIndex: "paymentProgress",
      key: "paymentProgress",
      align: align.center,
      render: (text: any) => <StatusTag value={text} />,
    },

    noticeId
      ? {
          title: L("SCHEDULE_CONTRACT_TABLE_ACTION"),
          dataIndex: "action",
          key: "action",
          align: align.center,

          render: (_, record) => {
            return <Button type="text" icon={<DeleteOutlined />} danger />
          },
        }
      : { title: "", dataIndex: "action", key: "action" },
  ]

  const scheduleColumns = [
    {
      title: L("SCHEDULE_CONTRACT_LIST_INDEX"),
      dataIndex: "index",
      key: "index",
      render: (text: string, record, index) => <>{index + 1}</>,
    },
    {
      title: (
        <span className="text-nowrap">{L("SCHEDULE_CONTRACT_LIST_CODE")}</span>
      ),
      dataIndex: "code",
      key: "code",
      render: (text: string) => <>{text}</>,
    },
    {
      title: L("SCHEDULE_CONTRACT_LIST_NAME"),
      dataIndex: "name",
      key: "name",
      render: (text: string) => <>{text}</>,
    },
    {
      title: L("SCHEDULE_CONTRACT_LIST_DESCRIPTION"),
      dataIndex: "description",
      key: "description",
      render: (text: string) => <>{text}</>,
    },
    {
      title: L("SCHEDULE_CONTRACT_LIST_PERCENTAGE"),
      dataIndex: "percentage",
      key: "percentage",
      render: (text: string) => <>{text}%</>,
    },
    {
      title: L("SCHEDULE_CONTRACT_LIST_DUE_DATE"),
      dataIndex: "dueDate",
      key: "dueDate",
      align: align.center,
      render: renderDate,
    },
    {
      title: L("SCHEDULE_CONTRACT_TABLE_TOTAL_VALUE"),
      dataIndex: "totalAmount",
      key: "totalAmount",
      align: align.right,
      render: (text: any) => <>{formatNumber(text)}</>,
    },
    {
      title: L("SCHEDULE_CONTRACT_TABLE_PAID_AMOUNT"),
      dataIndex: "paidAmount",
      key: "paidAmount",
      align: align.right,
      render: (text: any) => <>{formatNumber(text)}</>,
    },
    {
      title: L("SCHEDULE_CONTRACT_TABLE_REMAINING_AMOUNT"),
      dataIndex: "remainingAmount",
      key: "remainingAmount",
      align: align.right,
      render: (text: any) => <>{formatNumber(text)}</>,
    },
    {
      title: L("SCHEDULE_CONTRACT_TABLE_ESTIMATED_LATE_PAYMENT"),
      dataIndex: "estimatedLatePayment",
      key: "estimatedLatePayment",
      align: align.right,
      render: (text: any) => <>{formatNumber(text)}</>,
    },
    {
      title: L("SCHEDULE_CONTRACT_LIST_IS_SEND_NOTICE"),
      dataIndex: "sendNotification",
      key: "sendNotification",
      align: align.center,
      render: (sendNotification: boolean) => (
        <BellFilled
          style={{ color: sendNotification ? "#27AE60" : "#DEE3ED" }}
        />
      ),
    },
    {
      title: L("SCHEDULE_CONTRACT_TABLE_PAYMENT_STATUS"),
      dataIndex: "status",
      key: "status",
      align: align.center,
      render: (text: any) => <StatusTag value={text} />,
    },
  ]

  return (
    <DataTable>
      <Table
        dataSource={dataTable}
        columns={columns}
        rowKey="id"
        pagination={false}
        rowSelection={noticeId ? undefined : rowSelection}
        expandable={{
          expandIconColumnIndex: -1,
          expandedRowKeys: expandedRowKeys,
          onExpand: (expanded, record) =>
            handleExpand(record, { stopPropagation: () => {} }),
          expandedRowRender: (record) => (
            <div className="full-width expand-table">
              <Table
                rowKey="id"
                size="small"
                pagination={false}
                columns={scheduleColumns}
                dataSource={record?.paymentSchedule ?? []}
              />
            </div>
          ),
          rowExpandable: (record) => record.id,
          expandIcon: () => null, // Xóa icon expand mặc định (vì mình đã custom)
        }}
      />
    </DataTable>
  )
}

export default withRouter(ScheduleContractTable)
