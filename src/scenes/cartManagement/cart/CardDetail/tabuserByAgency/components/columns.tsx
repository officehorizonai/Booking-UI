import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { renderDotActiveWithText } from "@lib/helper"

const { align } = AppConsts

const columns = (actionColumn?, sources?) => {
  const data = [
    actionColumn,
    {
      title: L("PHONE_NUMBER"),
      dataIndex: "user",
      key: "user",
      ellipsis: true,
      width: 150,
      render: (user) => user?.phoneNumber,
    },
    {
      title: L("EMAIL"),
      dataIndex: "user",
      key: "user",
      width: 150,
      ellipsis: false,
      render: (user) => user?.emailAddress,
    },

    {
      title: L("TAB_TRADING_FLOOR"),
      dataIndex: "agencyMaster",
      width: 150,
      key: "agencyMaster",
      align: align.left,
      ellipsis: false,
      render: (agencyMaster) => <>{agencyMaster?.name}</>,
    },
    {
      title: L("TAB_TRADING_CURRENT_ERROR"),
      dataIndex: "user",
      width: 150,
      key: "user",
      align: align.center,
      ellipsis: false,
      render: (user) => (
        <>
          {user?.errorCount}/ {user?.violatedCount}
        </>
      ),
    },
    {
      title: L("TAB_TRADING_STATUS_BLOCK"),
      dataIndex: "user",
      width: 100,
      key: "user",
      align: align.center,
      ellipsis: false,
      render: (user) =>
        renderDotActiveWithText(!user?.isBlocked, "UNBLOCKED", "BLOCKED"),
    },
    {
      title: L("TAB_TRADING_STATUS_NUMBER_BLOCK"),
      dataIndex: "user",
      width: 100,
      key: "user",
      align: align.center,
      ellipsis: false,
      render: (user) => user?.blockedCount,
    },
  ]
  return data
}

export default columns
