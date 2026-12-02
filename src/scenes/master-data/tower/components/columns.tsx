import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"

import { formatNumber } from "@lib/helper"

const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("TOWER_LIST_CODE"),
      dataIndex: "code",
      key: "code",
      ellipsis: false,
      render: (code) => <>{code}</>,
    },
    {
      title: L("TOWNSHIP_SAP_CODE"),
      dataIndex: "maSAP",
      key: "maSAP",
      ellipsis: false,
      render: (maSAP) => <>{maSAP}</>,
    },
    {
      title: L("TOWER_LIST_PROJECT"),
      dataIndex: "project",
      key: "project",
      ellipsis: false,
      render: (project) => <>{project?.projectName}</>,
    },
    {
      title: L("TOWER_LIST_SIZE"),
      dataIndex: "size",
      key: "size",
      ellipsis: false,
      align: align.right,
      render: (size) => <>{formatNumber(size)}</>,
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
