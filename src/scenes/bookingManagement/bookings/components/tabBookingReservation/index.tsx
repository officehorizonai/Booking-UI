import * as React from "react"
import { useState, useEffect } from "react"
import { inject, observer } from "mobx-react"
import { Col, Row, Table } from "antd"
// import FileUploadWrap from "@components/FileUpload/FileUploadCRM";
import withRouter from "@components/Layout/Router/withRouter"
import Stores from "@stores/storeIdentifier"
import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import { formatNumber, renderDate, StatusTag } from "@lib/helper"
import BookingReservationStore from "@stores/booking/bookingReservationStore"
import { BookingReservationStatusEnum, getOptionsFromEnum } from "@lib/enum"
import FilterSelect from "@components/Filter/FilterSelect"
import BokingReservationOverview from "./bokingReservationOverview"

export interface IProps {
  bookingId: any
  bookingReservationStore: BookingReservationStore
  tabKey?: any
  tabSelected?: any
}

const reservationOption = getOptionsFromEnum(
  BookingReservationStatusEnum,
  "RESERVATION_STATUS"
)
const TabBookingReservation: React.FC<IProps> = inject(
  Stores.BookingReservationStore
)(
  observer(({ bookingId, tabSelected, bookingReservationStore, ...props }) => {
    const [filters, setFilters] = useState<any>({})
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    useEffect(() => {
      if (tabSelected === props.tabKey) {
        getAll()
      }
      console.log(filters)
    }, [bookingId, tabSelected, filters, maxResultCount, skipCount])

    const getAll = async () => {
      await bookingReservationStore.getAll({
        maxResultCount,
        skipCount,
        ...filters,
        bookingId,
      })
      await bookingReservationStore.getOverview({
        maxResultCount,
        skipCount,
        ...filters,
        bookingId,
      })
    }
    const handleFilterChange = async (newFilter) => {
      setFilters((prevFilters) => {
        const updatedFilters = { ...prevFilters, ...newFilter }
        return updatedFilters
      })
    }
    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }
    const columns = [
      {
        title: L("BOOKING_RESERVATION_NAME"),
        dataIndex: "code",
        key: "code",
        render: (code) => <>{code}</>,
      },
      {
        title: L("BOOKING_RESERVATION_CREATE_AT"),
        dataIndex: "createdAt",
        key: "createdAt",
        render: renderDate,
      },
      {
        title: L("BOOKING_RESERVATION_AMOUNT"),
        dataIndex: "amount",
        key: "amount",
        render: (amount) => <>{formatNumber(amount)}</>,
      },
      {
        title: L("BOOKING_RESERVATION_STATUS"),
        dataIndex: "status",
        key: "status",
        render: (status) => {
          const thisStatus = reservationOption.find(
            (item) => item.value === status
          )

          return <StatusTag value={thisStatus?.label} />
        },
      },
    ]
    const { tableData, overViewData, isLoading } = bookingReservationStore
    return (
      <>
        <Row gutter={[8, 8]}>
          <Col sm={{ span: 24 }}>
            <BokingReservationOverview data={overViewData} />
          </Col>
          <Col sm={{ span: 24 }}>
            <DataTable
              onRefresh={getAll}
              multiActionComponent={
                <Row gutter={[4, 8]}>
                  <Col sm={{ span: 4 }}>
                    <FilterSelect
                      placeholder={L("RESERVATION_STATUS")}
                      onChange={(value) =>
                        handleFilterChange({ status: value })
                      }
                      options={reservationOption}
                    />
                  </Col>
                </Row>
              }
              pagination={{
                pageSize: maxResultCount,
                total: tableData.totalCount ?? 0,
                onChange: handleTableChange,
              }}
            >
              <Table
                size="middle"
                loading={isLoading}
                rowKey="id"
                columns={columns}
                pagination={false}
                dataSource={tableData?.items ?? []}
                scroll={{
                  x: "max-content",
                  scrollToFirstRowOnChange: true,
                }}
              />
            </DataTable>
          </Col>
        </Row>
      </>
    )
  })
)

export default withRouter(TabBookingReservation)
