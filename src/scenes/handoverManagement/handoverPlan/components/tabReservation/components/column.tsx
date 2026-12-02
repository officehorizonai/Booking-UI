import { L } from "@lib/abpUtility"

import AppConsts from "@lib/appconst"
import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { renderDate, StatusTag } from "@lib/helper"

const { align } = AppConsts
const columns = (actionColumn?) => {
  const data = [
    {
      title: L("ID"),
      dataIndex: "id",
      key: "id",
      ellipsis: true,
      align: align.center,
      render: (id) => <>{id}</>,
    },
    actionColumn,
    {
      title: L("OWNER"),
      dataIndex: "user",
      key: "user",
      ellipsis: true,
      render: (user) => <>{user?.displayName}</>,
    },
    {
      title: L("REGISTER_DATE"),
      dataIndex: "fromDate",
      key: "fromDate",
      align: align.center,
      ellipsis: true,
      render: renderDate,
    },
    {
      title: L("DESCRIPTION"),
      dataIndex: "description",
      key: "description",
      ellipsis: true,
      render: (description) => <>{description}</>,
    },
    {
      title: L("ASSIGNED_USER"),
      dataIndex: "assignUser",
      key: "assignUser",
      ellipsis: true,
      render: (assignUser) => <>{assignUser?.displayName}</>,
    },
    {
      title: L("HANDOVER_STATUS"),
      dataIndex: "status",
      key: "status",
      ellipsis: true,
      render: (status) => (
        <>
          <StatusTag
            value={status?.code}
            color={status?.colorCode}
            backgroundColor={status?.borderColorCode}
          />
        </>
      ),
    },
    SystemHistoryColumn,
  ]

  return data
}

export default columns
