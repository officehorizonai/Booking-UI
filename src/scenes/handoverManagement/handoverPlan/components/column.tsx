import { L } from "@lib/abpUtility"

import AppConsts, { dateFormat, dateTimeFormat } from "@lib/appconst"
import dayjs from "dayjs"
import { CheckCircleOutlined, LoadingOutlined } from "@ant-design/icons"
import SystemHistoryColumn from "@components/DataTable/sysyemColumn"

const { align } = AppConsts
const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("HANDOVER_PLAN_LIST_HANDOVER_TIME"),
      dataIndex: "handOverDate",
      key: "handOverDate",

      render: (handOverDate) => (
        <>
          {dayjs(handOverDate).isValid() &&
            dayjs(handOverDate).format(dateTimeFormat)}
        </>
      ),
    },
    {
      title: L("HANDOVER_PLAN_LIST_SENDING_STATUS"),
      dataIndex: "status",
      key: "status",

      ellipsis: true,
      // render: (status) => renderStatus(status?.name, status?.colorCode, status?.borderColorCode)
    },
    {
      title: L("HANDOVER_PLAN_LIST_SENDING_DATE"),
      dataIndex: "fromDate",
      key: "fromDate",

      ellipsis: true,
      render: (fromDate) => <>{dayjs(fromDate).format(dateFormat)}</>,
    },
    {
      title: L("HANDOVER_UNIT_TOTAL_CONPLETED_UNHANDOVER"),
      dataIndex: "totalUnits",
      key: "totalUnits",

      align: align.center,
      render: (totalUnits, row) => (
        <>
          {totalUnits ?? 0}
          {" | "} {row.totalHandoverCompleted ?? 0} {" | "}
          {row.totalUnits - row.totalHandoverCompleted > 0
            ? row.totalUnits - row.totalHandoverCompleted
            : 0}
          {row.totalUnits - row.totalHandoverCompleted === 0 ? (
            <CheckCircleOutlined className="mx-2 text-success" />
          ) : (
            <LoadingOutlined className="mx-2 text-success" />
          )}
        </>
      ),
    },

    {
      title: L("TOTAL_ASSIGNED_USER"),
      dataIndex: "totalAssignUsers",
      key: "totalAssignUsers",
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
