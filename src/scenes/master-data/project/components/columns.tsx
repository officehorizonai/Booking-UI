import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"

const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("PROJECT_LIST_PROJECT_CODE"),
      dataIndex: "projectCode",
      key: "projectCode",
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
      title: L("PROJECT_LIST_TOWNSHIP"),
      dataIndex: "township",
      key: "township",
      ellipsis: false,
      render: (township) => <>{township?.name}</>,
    },
    {
      title: L("PROJECT_LIST_MANAGEMENT"),
      dataIndex: "management",
      key: "management",
      ellipsis: false,
      align: align.left,
      render: (management) => <>{management}</>,
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
