import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"

const { align } = AppConsts

const columns = (actionColumn?, sources?) => {
  const data = [
    actionColumn,
    {
      title: L("APPROVAL_PROCESS_MODULE"),
      dataIndex: "phoneNumber",
      key: "phoneNumber",
      ellipsis: true,
      render: (phone) => phone,
    },
    {
      title: L("APPROVAL_PROCESS_STATUS"),
      dataIndex: "emailAddress",
      key: "emailAddress",
      ellipsis: false,
      render: (email) => email,
    },

    {
      title: L("APPROVAL_PROCESS_CREATED_BY"),
      dataIndex: "titleName",
      key: "titleName",
      ellipsis: false,
      render: (titleName) => titleName,
    },
    {
      title: L("APPROVAL_PROCESS_CREATED_DATE"),
      dataIndex: "agencyMaster",
      key: "agencyMaster",
      align: align.left,
      ellipsis: false,
      render: (agencyMaster) => <>{agencyMaster?.name}</>,
    },
    SystemHistoryColumn,
  ]
  return data
}

export default columns
