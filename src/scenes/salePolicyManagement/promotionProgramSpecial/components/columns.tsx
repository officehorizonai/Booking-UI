import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { formatNumber, renderIsTrue } from "@lib/helper"

const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    {
      title: L("PAYMENT_PROMOTION_SPECIAL_ID"),
      dataIndex: "id",
      key: "id",
      align: align.left,
      width: 60,
      ellipsis: true,
      render: (id) => id,
    },
    actionColumn,

    {
      title: L("PAYMENT_PROMOTION_SPECIAL_TYPE"),
      dataIndex: "percentage",
      key: "percentage",
      align: align.left,
      width: 100,
      ellipsis: true,
      render: (percentage) => (
        <>{percentage ? L("TYPE_PERCENTAGE") : L("TYPE_AMOUNT")}</>
      ),
    },
    {
      title: L("PAYMENT_PROMOTION_SPECIAL_VALUE"),
      dataIndex: "percentage",
      key: "percentage",
      align: align.left,
      width: 100,
      ellipsis: true,
      render: (percentage, record) => (
        <>
          {percentage
            ? formatNumber(percentage) + "%"
            : formatNumber(record?.amount)}
        </>
      ),
    },
    {
      title: L("PAYMENT_PROMOTION_SPECIAL_STATUS"),
      dataIndex: "isUsed",
      key: "isUsed",
      width: 100,
      align: align.left,
      ellipsis: true,
      render: (isUsed) => <div>{renderIsTrue(isUsed)}</div>,
    },
    {
      title: L("PAYMENT_PROMOTION_SPECIAL_DESCRIPTION"),
      dataIndex: "description",
      key: "description",
      align: align.left,
      width: 150,
      render: (text) => <div className="small text-truncate-2">{text}</div>,
    },
    SystemHistoryColumn,
  ]

  return data
}

export default columns
