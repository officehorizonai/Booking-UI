import React, { useEffect, useState } from "react"
import { Button, Col, Row, Table } from "antd"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"
import { renderDateTime } from "@lib/helper"
import dayjs from "dayjs"
import utc from "dayjs/plugin/utc"
import BookingStore from "@stores/booking/bookingStore"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import DataTable from "@components/DataTable"
import { DownloadOutlined, EyeOutlined, UserOutlined } from "@ant-design/icons"
import AppDataStore from "@stores/appDataStore"
dayjs.extend(utc)

const downloadButton = async (urlDownload) => {
  const url = urlDownload
  const response = await fetch(url)
  const blob = await response.blob()
  const link = document.createElement("a")
  link.href = URL.createObjectURL(blob)
  link.download = `Booking-print_${dayjs().format("DD/MM/YYYY HH:mm:ss")}.pdf`
  link.click()
  URL.revokeObjectURL(link.href)
}

interface IProps {
  bookingId?: any
  tabKey?: string
  tabActiveKey?: string
  bookingStore: BookingStore
  appDataStore: AppDataStore
}
const HistoryPrint = inject(
  Stores.BookingStore,
  Stores.AppDataStore
)(
  observer(({ bookingId, tabKey, tabActiveKey, ...props }: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>({
      isActive: true,
    })
    useEffect(() => {
      console.log(tabKey, tabActiveKey)
      if (tabKey === tabActiveKey) {
        getHistory(bookingId)
      }
    }, [tabKey, tabActiveKey, maxResultCount, skipCount])

    const getHistory = async (bookingId) => {
      if (bookingId) {
        props.bookingStore.getAllBookingPrinting({
          ...filters,
          maxResultCount,
          skipCount,
          bookingId: bookingId,
        })
      }
    }

    const columns = [
      {
        title: L("ID"),
        dataIndex: "id",
        key: "id",
        width: 80,
        render: (id) => <div>{id}</div>,
      },
      {
        title: L("BOOKING_PRINTING_CODE"),
        dataIndex: "code",
        key: "code",
        width: 100,
        render: (code) => <div>{code}</div>,
      },
      {
        title: L("BOOKING_PRINTING_NAME"),
        dataIndex: "notificationTemplate",
        key: "notificationTemplate",
        width: 200,
        render: (notificationTemplate) => (
          <>{notificationTemplate?.templateName}</>
        ),
      },
      {
        title: L("BOOKING_PRINTING_TYPE"),
        dataIndex: "isDraft",
        key: "isDraft",
        width: 150,
        render: (isDraft) => (
          <div className="d-flex justify-content-center ">
            <p
              style={{
                color: isDraft ? "#C8660E" : "#1E854A",
                backgroundColor: isDraft ? "#FBD2B1" : "#BCF0D2",
                borderRadius: "8px",
                padding: "4px 8px",
                width: "fit-content",
                fontWeight: 600,
                textAlign: "center",
                fontSize: "12px",
              }}
            >
              {L(isDraft ? "PRINT_DRAFT" : "PRINT_REAL")}
            </p>
          </div>
        ),
      },
      {
        title: L("BOOKING_PRINTING_CREATE_BY"),
        dataIndex: "creatorUser",
        key: "creatorUser",
        width: 150,
        render: (creatorUser) => (
          <div className="d-flex align-items-center">
            <UserOutlined className="mr-1" style={{ color: "#961212" }} />
            {creatorUser?.displayName}
          </div>
        ),
      },
      {
        title: L("BOOKING_PRINTING_CREATE_AT"),
        dataIndex: "creationTime",
        key: "creationTime",
        width: 150,
        render: (creationTime) => <>{renderDateTime(creationTime)}</>,
      },
      {
        title: L(""),
        dataIndex: "id",
        key: "id",
        width: 60,
        render: (id, row) => (
          <div className="d-flex justify-content-center align-items-center">
            <Button
              type="text"
              className="mr-1"
              icon={<EyeOutlined style={{ color: "#961212" }} />}
              onClick={() => window.open(row?.file?.fileUrl, "_blank")}
            />
            <Button
              type="text"
              className="mr-1"
              icon={<DownloadOutlined style={{ color: "#961212" }} />}
              onClick={() => downloadButton(row?.file?.fileUrl)}
            />
          </div>
        ),
      },
    ]

    const { historyPrintData } = props.bookingStore
    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }
    const handleFilterChange = async (newFilter) => {
      setFilters((prevFilters) => {
        const updatedFilters = { ...prevFilters, ...newFilter }
        return updatedFilters
      })

      handleTableChange({
        current: 1,
        pageSize: maxResultCount,
      })
    }

    // const { projects, agencyMasters, listEmployee } = props.appDataStore

    // const customFilter = () => {
    //   return (
    //     <Row gutter={[4, 0]}>
    //       <Col sm={{ span: 5 }}>
    //         <FilterSelect
    //           placeholder={L("PROJECT_ID")}
    //           onChange={(value) => handleFilterChange({ projectId: value })}
    //           options={projects}
    //         />
    //       </Col>
    //       <Col sm={{ span: 6 }}>
    //         <FilterSelect
    //           placeholder={L("AGENCY_MASTER_ID")}
    //           onChange={(value) =>
    //             handleFilterChange({ agencyMasterId: value })
    //           }
    //           options={agencyMasters}
    //         />
    //       </Col>
    //       <Col sm={{ span: 5 }}>
    //         <FilterSelect
    //           placeholder={L("STAFF_ID")}
    //           onChange={(value) => handleFilterChange({ staffId: value })}
    //           options={listEmployee}
    //         />
    //       </Col>
    //     </Row>
    //   )
    // }

    return (
      <Row>
        <Col sm={{ span: 24, offset: 0 }}>
          <span
            style={{
              color: "#961212",
              fontWeight: 600,
              fontSize: "16px",
              lineHeight: "24px",
            }}
          >
            {L("BOOKING_PRINTING_HISTORY")}
          </span>
        </Col>
        <Col sm={{ span: 24, offset: 0 }}>
          <DataTable
            handleSearch={handleFilterChange}
            pagination={{
              pageSize: maxResultCount,
              total: historyPrintData?.totalCount ?? 0,
              onChange: handleTableChange,
            }}
          >
            <Table
              size="middle"
              rowKey="id"
              columns={columns}
              pagination={false}
              dataSource={historyPrintData.items ?? []}
              scroll={{
                x: "max-content",
                scrollToFirstRowOnChange: true,
              }}
            />
          </DataTable>
        </Col>
      </Row>
    )
  })
)

export default withRouter(HistoryPrint)
