import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"

const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("PAYMENT_SCHEDULE_LIST_CODE"),
      dataIndex: "code",
      key: "code",
      align: align.left,
      ellipsis: true,
      render: (code) => <>{code}</>,
    },
    {
      title: L("PAYMENT_SCHEDULE_LIST_CONTENT"),
      dataIndex: "content",
      key: "content",
      align: align.left,
      ellipsis: true,
      render: (content, item) => (
        <>
          {L("PAYMENT_SCHEDULE_LIST_CONTENT")} :{" "}
          {item?.paymentScheduleDetails?.length}{" "}
          {L("PAYMENT_SCHEDULE_LIST_BATCH")} :{" "}
          {item?.paymentScheduleDetails
            ?.map((item) => item?.paymentPercentage)
            .join(" - ")}
        </>
      ),
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
