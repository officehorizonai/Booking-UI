import * as React from "react"
import { useState, useEffect } from "react"
import { inject, observer } from "mobx-react"
import { Table, Tag } from "antd"
// import FileUploadWrap from "@components/FileUpload/FileUploadCRM";
import withRouter from "@components/Layout/Router/withRouter"
import Stores from "@stores/storeIdentifier"
import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import {
  BookingPaymentStatusEnum,
  BookingStatusEnum,
  getOptionsFromEnum,
} from "@lib/enum"
import BookingStore from "@stores/booking/bookingStore"
import {
  CalendarOutlined,
  HomeOutlined,
  HourglassOutlined,
  ShoppingCartOutlined,
  UserOutlined,
} from "@ant-design/icons"
import { RenderDateRemaining, renderDateTime } from "@lib/helper"
const { align } = AppConsts
const BookingStatus = getOptionsFromEnum(BookingStatusEnum)
const PaymentStatus = getOptionsFromEnum(BookingPaymentStatusEnum)

export interface IActivityProps {
  unitId: any
  bookingStore: BookingStore
  tabKey?: any
  tabSelected?: any
}

const TabBookingInfo: React.FC<IActivityProps> = inject(Stores.BookingStore)(
  observer(({ unitId, tabSelected, bookingStore, ...props }) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState({ isActive: true })

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
      getAll()
    }

    const handleFilterChange = async (newFilter) => {
      setFilters({ ...filters, ...newFilter })
    }

    useEffect(() => {
      getAll()
    }, [skipCount, filters, maxResultCount])

    useEffect(() => {
      if (tabSelected === props.tabKey) {
        getAll()
      }
    }, [unitId, tabSelected])

    const getAll = async () => {
      await bookingStore.getAll({
        ...filters,
        unitId,
        maxResultCount,
        skipCount,
      })
    }

    const columns = [
      {
        title: L("UNIT_DETAIL_BOOKING_INFO"),
        dataIndex: "info",
        ellipsis: false,
        key: "info",
        render: (info, item) => (
          <>
            {" "}
            <div className="flex column">
              <strong>
                {L("BOOKING_LIST_BOOKING_ID")}: {item?.id}
              </strong>
              <span title={L("BOOKING_LIST_BOOKING_DATE")}>
                <CalendarOutlined /> {renderDateTime(item?.creationTime)}
              </span>
              <span title="BOOKING_LIST_BOOKING_EXPIRIED">
                <HourglassOutlined />{" "}
                <strong className="color-error">
                  <RenderDateRemaining expiryDate={item?.expiredDate} />
                </strong>
              </span>
            </div>
          </>
        ),
      },
      {
        title: L("UNIT_DETAIL_BOOKING_PRODUCT"),
        dataIndex: "productInfo",
        ellipsis: false,
        key: "productInfo",
        render: (productInfo, item) => (
          <>
            <div className="flex column">
              <strong>{item.project?.projectCode}</strong>
              <span>
                <HomeOutlined /> {item.unit?.unitName}
              </span>
              <span>
                <ShoppingCartOutlined /> {item?.bookingValue}
              </span>
            </div>
          </>
        ),
      },
      {
        title: L("BOOKING_LIST_CUSTOMER"),
        dataIndex: "customers",
        key: "customers",
        ellipsis: true,
        render: (customers) => (
          <span>{customers?.find((item) => item.isPrimary)?.fullName}</span>
        ),
      },
      {
        title: L("UNIT_DETAIL_BOOKING_BOOKER_INFO"),
        dataIndex: "staff",
        key: "staff",
        ellipsis: true,
        render: (staff, item) => (
          <div className="flex column">
            <strong>{item.agencyMaster?.name}</strong>
            <span>
              <UserOutlined /> {staff?.displayName}
            </span>
          </div>
        ),
      },
      {
        title: L("UNIT_DETAIL_BOOKING_STATUS"),
        dataIndex: "status",
        key: "status",
        align: align.center,
        ellipsis: true,
        render: (status) => (
          <Tag>
            {BookingStatus?.find((item) => item?.value === status)?.label}
          </Tag>
        ),
      },
      {
        title: L("BOOKING_LIST_PAYMENT_STATUS"),
        dataIndex: "paymentStatus",
        key: "paymentStatus",
        align: align.center,
        ellipsis: true,
        render: (status) => (
          <Tag>
            {PaymentStatus?.find((item) => item?.value === status)?.label}
          </Tag>
        ),
      },

      {
        title: L("UNIT_DETAIL_BOOKING_NOTE"),
        dataIndex: "description",
        key: "description",
        ellipsis: false,
        render: (note) => (
          <>
            <span style={{ maxWidth: 200 }} className="text-truncate-3">
              {note}
            </span>
          </>
        ),
      },
    ]

    return (
      <>
        <DataTable
          onRefresh={getAll}
          handleSearch={handleFilterChange}
          searchPlaceholder={"FILTER_KEYWORD_BOOKING"}
          pagination={{
            pageSize: maxResultCount,
            total: bookingStore.tableData.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            loading={bookingStore.isLoading}
            className=""
            rowKey={(record) => ""}
            columns={columns}
            pagination={false}
            dataSource={bookingStore.tableData.items ?? []}
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
      </>
    )
  })
)

export default withRouter(TabBookingInfo)
