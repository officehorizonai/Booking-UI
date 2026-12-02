import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { renderIsActive } from "@lib/helper"

const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    {
      title: L("PAYMENT_SCHEDULE_ID"),
      dataIndex: "id",
      key: "id",
      width: 40,
      render: (code) => <span className="small">{code}</span>,
    },
    actionColumn,
    {
      title: L("PAYMENT_SCHEDULE_PROJECT"),
      dataIndex: "projectName",
      key: "projectName",
      align: align.left,
      width: 150,

      render: (code) => <span className="small">{code}</span>,
    },
    {
      title: L("PAYMENT_SCHEDULE_PROGRESS"),
      dataIndex: "progress",
      key: "progress",
      align: align.center,
      width: 180,
      render: (text) => <span className="small">{text}</span>,
    },
    {
      title: L("PAYMENT_SCHEDULE_STATUS"),
      dataIndex: "isActive",
      key: "isActive",
      align: align.center,
      width: 100,
      render: renderIsActive,
    },

    {
      title: L("PAYMENT_SCHEDULE_NOTE"),
      dataIndex: "description",
      key: "description",
      align: align.left,
      width: 300,
      render: (description) => <span className="small">{description}</span>,
    },
    SystemHistoryColumn,
  ]

  return data
}

export default columns
