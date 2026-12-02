import React, { useEffect, useState } from "react"

import { Col, Row, Table } from "antd"
import { L } from "@lib/abpUtility"
// import FileUploadWrap from "@components/FileUpload/FileUploadCRM";
import withRouter from "@components/Layout/Router/withRouter"
import { renderDateTime } from "@lib/helper"
import dayjs from "dayjs"
import utc from "dayjs/plugin/utc"
import { dateTimeFormat } from "@lib/appconst"
dayjs.extend(utc)

interface IProps {
  dataTable: any[]
}

const AuditLog: React.FC<IProps> = ({ dataTable }) => {
  const [data, setData] = useState<any>(false)

  useEffect(() => {
    convertData(dataTable ?? [])
  }, [dataTable])

  const convertData = async (dataInput: any[]) => {
    const dataTableOld = [] as any

    const dataSort = dataInput?.sort(function (left, right) {
      return dayjs.utc(right.changeTime).diff(dayjs.utc(left.changeTime))
    })

    dataSort?.map((auditlog) => {
      auditlog?.items?.map((item) => {
        const newItem = { ...item, user: auditlog?.user }
        dataTableOld.push(newItem)
      })
    })
    dataTableOld.map((item) => {
      if (
        item.propertyName === "EndDate" ||
        item.propertyName === "ExpiryDate" ||
        item.propertyName === "StartDate" ||
        item.propertyName === "ValidDate" ||
        item.propertyName === "PaymentDate"
      ) {
        item.newValueDisplay = dayjs(item.newValueDisplay).format(
          dateTimeFormat
        )
        if (item.originalValueDisplay) {
          item.originalValueDisplay = dayjs(item.originalValueDisplay).format(
            dateTimeFormat
          )
        }
      }
    })
    const dataTable = [...dataTableOld]

    dataTableOld.map((item, index) => {
      if (
        dataTableOld[index - 1] &&
        item?.changeTime === dataTableOld[index - 1].changeTime
      ) {
        const { changeTime, user, ...newItem } = item

        dataTable.splice(index, 1, newItem)
      }
    })
    setData(dataTable)
  }
  const columns = [
    {
      title: L("AUDIT_LOG_CHANGE_TIME"),
      dataIndex: "changeTime",
      key: "changeTime",
      width: 80,
      render: renderDateTime,
    },
    {
      title: L("AUDIT_LOG_UPDATED_BY"),
      dataIndex: "user",
      key: "user",
      width: 80,
      render: (user) => <div>{user?.displayName}</div>,
    },
    {
      title: L("AUDIT_LOG_PROPERTIES"),
      dataIndex: "propertyName",
      key: "propertyName",
      width: 80,
      render: (propertyName, row) => <>{propertyName}</>,
    },
    {
      title: L("AUDIT_LOG_OLD_VALUE"),
      dataIndex: "originalValueDisplay",
      key: "originalValueDisplay",
      width: 150,
      render: (originalValueDisplay) => <>{originalValueDisplay}</>,
    },
    {
      title: L("AUDIT_LOG_NEW_VALUE"),
      dataIndex: "newValueDisplay",
      key: "newValueDisplay",
      width: 150,
      render: (newValueDisplay) => <>{newValueDisplay}</>,
    },
  ]

  return (
    <Row>
      <Col sm={{ span: 24, offset: 0 }}>
        <Table
          size="middle"
          rowKey="id"
          columns={columns}
          pagination={false}
          dataSource={data ?? []}
          scroll={{
            x: "max-content",
            scrollToFirstRowOnChange: true,
          }}
        />
      </Col>
    </Row>
  )
}

export default withRouter(AuditLog)
