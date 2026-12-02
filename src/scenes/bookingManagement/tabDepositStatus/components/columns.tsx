import { CalendarOutlined } from "@ant-design/icons"
import CustomerViewMoreRender from "@components/DataTable/components/customerViewMoreRender"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { BookingReservationStatusEnum, getOptionsFromEnum } from "@lib/enum"
import { formatNumber, renderDateTime, StatusTag } from "@lib/helper"
const { align } = AppConsts

const reservationOption = getOptionsFromEnum(
  BookingReservationStatusEnum,
  "RESERVATION_STATUS"
)
const columns = (actionColumn, fileColumn, listBookingStatus?) => {
  const data = [
    actionColumn,

    {
      title: L("BOOKING_DEPOSIT_BOOKING_CODE"),
      dataIndex: "bookingId",
      key: "bookingId",
      fixed: "left",
      with: 120,
      render: (code) => <>{code}</>,
    },
    {
      title: L("BOOKING_DEPOSIT_UNIT_NAME"),
      dataIndex: "unitName",
      key: "unitName",
      with: 120,
      render: (_, record) => <>{record?.booking?.unit?.unitName}</>,
    },
    {
      title: L("BOOKING_DEPOSIT_DEPOSIT_AMOUNT"),
      dataIndex: "amount",
      key: "amount",
      with: 120,
      align: align.right,
      render: (amount) => <>{formatNumber(amount)}</>,
    },

    {
      title: L("BOOKING_DEPOSIT_CREATE_AT"),
      dataIndex: "createdAt",
      key: "createdAt",
      with: 120,
      render: (_, record) => (
        <>
          <CalendarOutlined style={{ color: "#961212" }} />{" "}
          {renderDateTime(record?.booking?.creationTime)}
        </>
      ),
    },
    {
      title: L("BOOKING_DEPOSIT_EXPIRIED_DATE"),
      dataIndex: "expiredDate",
      key: "expiredDate",
      with: 120,
      render: (_, record) => (
        <>
          <CalendarOutlined style={{ color: "#961212" }} />{" "}
          {renderDateTime(record?.booking?.expiredDate)}
        </>
      ),
    },
    {
      title: L("BOOKING_DEPOSIT_STATUS"),
      dataIndex: "status",
      key: "status",
      with: 120,
      render: (status) => {
        const thisStatus = reservationOption.find(
          (item) => item.value === status
        )
        return <StatusTag value={thisStatus?.label} />
      },
    },
    {
      title: L("BOOKING_DEPOSIT_BOOKING_STATUS"),
      dataIndex: "bookingStatus",
      key: "bookingStatus",
      with: 120,
      render: (_, record) => {
        const currentStatus = listBookingStatus?.find(
          (item) => item?.id === record?.booking?.statusId
        )
        return (
          <StatusTag
            value={currentStatus?.name}
            color={currentStatus?.color}
            backgroundColor={currentStatus?.backgroundColor}
          />
        )
      },
    },
    {
      title: L("BOOKING_LIST_CUSTOMER"),

      dataIndex: "customers",
      key: "customers",
      ellipsis: true,
      with: 120,
      render: (_, record) => CustomerViewMoreRender(record?.booking?.customers),
    },
    {
      title: L("BOOKING_DEPOSIT_CART"),
      dataIndex: "cart",
      key: "cart",
      with: 120,
      render: (_, record) => <>{record?.booking?.cart?.name}</>,
    },
    {
      title: L("BOOKING_DEPOSIT_TOWSHIP"),
      dataIndex: "towship",
      key: "towship",
      with: 120,
      render: (_, record) => (
        <>{record?.booking?.unit?.project?.towship?.name}</>
      ),
    },
    {
      title: L("BOOKING_DEPOSIT_PROJECT"),
      dataIndex: "project",
      key: "project",
      with: 120,
      render: (_, record) => <>{record?.booking?.unit?.project?.projectName}</>,
    },
    {
      title: L("BOOKING_DEPOSIT_TOWER"),
      dataIndex: "tower",
      key: "tower",
      with: 120,
      render: (_, record) => <>{record?.booking?.unit?.tower?.name}</>,
    },
    {
      title: L("BOOKING_DEPOSIT_CONFIRM_USER"),
      dataIndex: "user",
      key: "user",
      with: 120,
      render: (_, record) => <>{record?.approver?.DisplayName}</>,
    },
    fileColumn,
  ]

  return data
}

export default columns
