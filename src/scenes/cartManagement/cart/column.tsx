import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { ReactComponent as Bell } from "@assets/icons/cartBooking.svg"
import { ReactComponent as Home } from "@assets/icons/home.svg"
import { ReactComponent as Notebook } from "@assets/icons/cartContract.svg"
import {
  formatNumber,
  renderDateTime,
  renderDotActiveWithText,
} from "@lib/helper"

const { align } = AppConsts
const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("CART_LIST_CART_NAME"),
      dataIndex: "name",
      key: "name",
      width: 240,
      render: (name) => <>{name}</>,
    },
    {
      title: L("CART_LIST_CART_PROJET"),
      dataIndex: "project",
      key: "project",
      width: 170,
      render: (project) => <>{project?.projectName}</>,
    },
    {
      title: L("TRADINGFLOOR_STATUS"),
      dataIndex: "isActive",
      key: "isActive",
      align: align.center,
      width: 150,
      ellipsis: true,
      render: (isActive) => renderDotActiveWithText(isActive),
    },
    {
      title: L("CART_LIST_IS_COMMON_CART"),
      dataIndex: "isCommonCart",
      key: "isCommonCart",
      width: 140,
      align: align.center,
      render: (isCommonCart) => (
        <div className="d-flex justify-content-center ">
          <p
            style={{
              color: isCommonCart ? "#096DD9" : "#27AE60",
              backgroundColor: isCommonCart ? "#E6F7FF" : "#E6F9EE",
              // border: `1px solid ${isCommonCart ? "#91D5FF" : "#6dd909"}`,
              borderRadius: "4px",
              padding: "2px 6px",
              width: "fit-content",
              fontWeight: 600,
              textAlign: "center",
              fontSize: "12px",
            }}
          >
            {L(
              isCommonCart
                ? "CART_DETAIL_COMMON_CART"
                : "CART_DETAIL_PRIVATE_CART"
            )}
          </p>
        </div>
      ),
    },
    {
      title: L("CART_LIST_CART_MAKETPLACE"),
      dataIndex: "agencyMasters",
      key: "agencyMasters",
      ellipsis: false,
      width: 250,
      render: (agencyMasters) => (
        <div className="text-truncate-1">
          {agencyMasters?.map((item, index) => (
            <span className="mr-1" key={item.id}>
              {item.name}
              {index !== agencyMasters.length - 1 && ","}
            </span>
          ))}
        </div>
      ),
    },

    {
      title: L("CART_LIST_OVERVIEW"),
      dataIndex: "totalBookings",
      key: "totalBookings",
      width: 200,
      render: (totalBookings, item) => (
        <div className="w-100 d-flex">
          <div className="d-flex align-items-center w-30">
            <Home className="mr-1" />
            {formatNumber(item?.totalUnits)}
          </div>
          <div className="d-flex align-items-center w-30">
            <Bell className="mr-1" />
            {formatNumber(totalBookings)}
          </div>
          <div className="d-flex align-items-center w-30">
            <Notebook className="mr-1" />
            {formatNumber(item?.totalContracts)}
          </div>
        </div>
      ),
    },
    {
      title: L("CART_LIST_TIME_CART"),
      dataIndex: "startShowCart",
      key: "startShowCart",
      align: align.left,
      ellipsis: true,
      render: (startShowCart, item) => (
        <div>
          <div>{renderDateTime(startShowCart) ?? "--"}</div>
          <div>{renderDateTime(item?.endShowCart) ?? "--"}</div>
        </div>
      ),
    },
    {
      title: L("CART_LIST_TIME_BOOKING"),
      dataIndex: "startBooking",
      key: "startBooking",
      align: align.left,
      ellipsis: true,
      render: (startBooking, item) => (
        <div>
          <div>{renderDateTime(startBooking) ?? "--"}</div>
          <div>{renderDateTime(item?.endBooking) ?? "--"}</div>
        </div>
      ),
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
