import {
  HomeOutlined,
  ShoppingCartOutlined,
  UserOutlined,
} from "@ant-design/icons"
import CustomerViewMoreRender from "@components/DataTable/components/customerViewMoreRender"
import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { BookingPaymentStatusEnum, getOptionsFromEnum } from "@lib/enum"
import { formatNumber, StatusTag } from "@lib/helper"
const { align } = AppConsts

const PaymentStatus = getOptionsFromEnum(
  BookingPaymentStatusEnum,
  "PAYMENT_STATUS"
)

const columns = (
  actionColumn,
  syncColumn: any = undefined,
  listBookingStatus
) => {
  const data = [
    {
      title: L("BOOKING_LIST_PRODUCT"),
      dataIndex: "productInfo",
      ellipsis: false,
      fixed: "left",
      key: "productInfo",
      render: (productInfo, item) => (
        <>
          <div className="flex column">
            <strong>{item.unit?.projectName}</strong>
            <span>
              <HomeOutlined /> {item.unit?.unitName}
            </span>
            <span>
              <ShoppingCartOutlined /> {formatNumber(item?.unit?.price)}
            </span>
          </div>
        </>
      ),
    },
    actionColumn,
    {
      title: L("BOOKING_LIST_CUSTOMER"),
      dataIndex: "customers",
      key: "customers",
      ellipsis: true,
      render: (customers) => CustomerViewMoreRender(customers),
    },
    {
      title: L("BOOKING_LIST_BOOKER_INFO"),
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
      title: L("BOOKING_LIST_STATUS"),
      dataIndex: "status",
      key: "status",
      align: align.center,
      ellipsis: true,
      render: (status) => (
        <span
          className="status-tag w-fit"
          style={{
            color: status?.color ?? "#fff",
            backgroundColor: status?.backgroundColor ?? "#999",
          }}
        >
          {status?.name}
        </span>
      ),
    },
    {
      title: L("BOOKING_LIST_PAYMENT_STATUS"),
      dataIndex: "paymentStatus",
      key: "paymentStatus",
      align: align.center,
      ellipsis: true,
      render: (status) => (
        <StatusTag
          value={PaymentStatus?.find((item) => item?.value === status)?.label}
        />
      ),
    },
    {
      title: L("BOOKING_LIST_NOTE"),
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
    syncColumn,
    SystemHistoryColumn,
  ].filter(Boolean)

  return data
}

export default columns
