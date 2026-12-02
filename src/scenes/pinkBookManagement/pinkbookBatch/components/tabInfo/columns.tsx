import CustomerViewMoreRender from "@components/DataTable/components/customerViewMoreRender"
import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"

import { renderDate, renderDotActive } from "@lib/helper"
import { Tag } from "antd"

const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("PINKBOOK_LIST_PINKBOOK_BATCH"),
      dataIndex: "pinkBookBatch",
      key: "pinkBookBatch",
      ellipsis: false,
      render: (pinkBookBatch, item) => <>{pinkBookBatch?.name}</>,
    },
    {
      title: L("PINKBOOK_LIST_CONTRACT"),
      dataIndex: "contract",
      key: "contract",
      ellipsis: false,
      render: (contract) => <>{contract?.code}</>,
    },
    {
      title: L("PINKBOOK_LIST_CUSTOMER"),
      dataIndex: "customer",
      key: "customer",
      align: align.left,
      ellipsis: true,
      render: (customer, item) =>
        CustomerViewMoreRender(item?.contract?.booking?.customers),
    },
    {
      title: L("PINKBOOK_LIST_HANDOVER_DATE"),
      dataIndex: "handoverDate",
      key: "handoverDate",
      ellipsis: false,
      render: (handoverDate) => <>{renderDate(handoverDate)}</>,
    },
    {
      title: L("PINKBOOK_LIST_COMPLETED_BOOK_FEE"),
      dataIndex: "isCompletedBookFee",
      key: "isCompletedBookFee",
      align: align.center,
      width: 100,
      ellipsis: false,
      render: (value) => renderDotActive(value),
    },
    {
      title: L("PINKBOOK_LIST_COMPLETED_CHECKING_FEE"),
      dataIndex: "isCompletedCheckingFee",
      key: "isCompletedCheckingFee",
      align: align.center,
      width: 100,
      ellipsis: false,
      render: (value) => renderDotActive(value),
    },
    {
      title: L("PINKBOOK_LIST_COMPLETED_LAND_FEE"),
      dataIndex: "isCompletedLandFee",
      key: "isCompletedLandFee",
      align: align.center,
      width: 100,
      ellipsis: false,
      render: (value) => renderDotActive(value),
    },
    {
      title: L("PINKBOOK_LIST_COMPLETED_LAST_DEPOSIT"),
      dataIndex: "isCompletedLastDeposit",
      key: "isCompletedLastDeposit",
      align: align.center,
      width: 100,
      ellipsis: false,
      render: (value) => renderDotActive(value),
    },

    {
      title: L("PINKBOOK_LIST_COMPLETED_REGISTRATION_FEE"),
      dataIndex: "isCompletedRegistrationFee",
      key: "isCompletedRegistrationFee",
      align: align.center,
      width: 100,
      ellipsis: false,
      render: (value) => renderDotActive(value),
    },
    {
      title: L("PINKBOOK_LIST_STATUS"),
      dataIndex: "status",
      key: "status",
      align: align.center,
      ellipsis: false,
      render: (cart) => <Tag>{cart?.name}</Tag>,
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
