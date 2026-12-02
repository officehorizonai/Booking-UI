import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"

import { renderDate } from "@lib/helper"
import { Tag } from "antd"

const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("SALE_EVENT_LIST_OPENING_DATE"),
      dataIndex: "openingDate",
      key: "openingDate",
      ellipsis: false,
      render: (openingDate, item) => (
        <>
          {renderDate(item?.startDate)} - {renderDate(item?.endDate)}
        </>
      ),
    },
    {
      title: L("SALE_EVENT_LIST_VALID_DATE"),
      dataIndex: "validDate",
      key: "validDate",
      ellipsis: true,
      render: renderDate,
    },
    {
      title: L("SALE_EVENT_LIST_CART"),
      dataIndex: "cart",
      key: "cart",
      align: align.center,
      ellipsis: false,
      render: (cart) => <Tag>{cart?.name}</Tag>,
    },

    {
      title: L("SALE_EVENT_LIST_NUMBER_PRODUCT"),
      dataIndex: "numProduct",
      key: "numProduct",
      align: align.left,
      ellipsis: true,
      render: (numProduct) => <>{numProduct}</>,
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
