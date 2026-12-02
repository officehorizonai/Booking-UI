import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import { renderDate } from "@lib/helper"
// import AppConsts from "@lib/appconst";
const columns = (actionColumn?) => {
  const data = [
    actionColumn,

    {
      title: L("COMMISSION_WBS_PROJECT_CODE"),
      dataIndex: "projectCode",
      key: "projectCode",
      width: 350,
      render: (projectCode: string) => <div>{projectCode}</div>,
    },
    {
      title: L("COMMISSION_WBS_EFFECTIVE_DATE"),
      dataIndex: "effectiveDate",
      key: "effectiveDate",
      width: 350,
      render: renderDate,
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
