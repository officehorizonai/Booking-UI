import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { renderDate, renderIsActive } from "@lib/helper"

const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    {
      title: L("LOAN_PROGRAM_ID"),
      dataIndex: "id",
      key: "id",
      width: 40,
      render: (code) => <span className="small">{code}</span>,
    },
    actionColumn,
    {
      title: L("LOAN_PROGRAM_CODE"),
      dataIndex: "code",
      key: "code",
      align: align.left,
      width: 100,

      render: (code) => <span className="small">{code}</span>,
    },
    {
      title: L("LOAN_PROGRAM_DETAIL_START_DATE"),
      dataIndex: "startDate",
      key: "startDate",
      align: align.center,
      width: 100,

      render: (startDate) => renderDate(startDate),
    },
    {
      title: L("LOAN_PROGRAM_DETAIL_END_DATE"),
      dataIndex: "endDate",
      key: "endDate",
      align: align.center,
      width: 100,

      render: (startDate) => renderDate(startDate),
    },
    {
      title: L("LOAN_PROGRAM_STATUS"),
      dataIndex: "isActive",
      key: "isActive",
      align: align.center,
      width: 100,
      render: renderIsActive,
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
