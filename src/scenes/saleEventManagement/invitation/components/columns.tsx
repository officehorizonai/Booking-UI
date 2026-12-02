import { HomeOutlined, ShoppingCartOutlined } from "@ant-design/icons"
import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"

import { renderDate } from "@lib/helper"

const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("INVITATION_LIST_CUSTOMER"),
      dataIndex: "cus",
      key: "cus",
      ellipsis: false,
      render: (_, item) => <>{item?.booking?.customers[0]?.fullName}</>,
    },
    {
      title: L("INVITATION_LIST_TICKET"),
      dataIndex: "ticket",
      key: "ticket",
      ellipsis: false,
      render: (_, item) => (
        <>
          <div className="flex column">
            <span>
              {L("INVITATION_LIST_CHECKIN")}: {renderDate(item.checkinDate)}
            </span>
            <span>
              {L("INVITATION_LIST_BALLOTTING")}:{" "}
              {renderDate(item.ballottingDate)}
            </span>
            <span>
              {L("INVITATION_LIST_GET_QUEUE_NUMBER")}:{" "}
              {renderDate(item.getQueueNumberDate)}
            </span>
          </div>
        </>
      ),
    },
    {
      title: L("INVITATION_LIST_PRODUCT"),
      dataIndex: "product",
      key: "product",
      ellipsis: false,
      render: (_, item) => (
        <>
          <div className="flex column">
            <strong>{item.booking?.unit?.projectName}</strong>
            <span>
              <HomeOutlined /> {item.booking?.unit?.unitName}
            </span>
            <span>
              <ShoppingCartOutlined /> {item?.booking?.unit?.price ?? 0}
            </span>
          </div>
        </>
      ),
    },
    {
      title: L("INVITATION_LIST_ACCOUNT"),
      dataIndex: "account",
      key: "account",
      align: align.center,
      ellipsis: false,
      render: (account) => <>--</>,
    },

    {
      title: L("INVITATION_LIST_SEND_NOTY_STATUS"),
      dataIndex: "status",
      key: "status",
      align: align.center,
      ellipsis: false,
      render: (status) => <>--</>,
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
