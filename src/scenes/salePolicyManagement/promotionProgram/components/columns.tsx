import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { ReactComponent as Dolar } from "@assets/icons/dolar.svg"
import { ReactComponent as Percent } from "@assets/icons/Percent.svg"
import { IconCustom } from "@components/Icon"
import { formatNumber, renderDate } from "@lib/helper"

const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("PROMOTION_LIST_DISCOUNT_METHOD"),
      dataIndex: "discountMethod",
      key: "discountMethod",
      ellipsis: true,
      width: 150,
      align: align.center,
      render: (val, item) => (
        <>
          {item?.amount ? (
            <span className="flex gap-1 center-content">
              {IconCustom({
                iconPath: Dolar,
                title: L("PROMOTION_METHOD_AMOUT"),
                style: { fontSize: 18 },
              })}
              {formatNumber(item?.amount)}
            </span>
          ) : (
            <span className="flex gap-1 center-content">
              {IconCustom({
                iconPath: Percent,
                title: L("PROMOTION_METHOD_PERCENT"),
                style: { fontSize: 12 },
              })}
              {formatNumber(item?.percentage)}
            </span>
          )}
        </>
      ),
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
      title: L("PROMOTION_LIST_NOTE"),
      dataIndex: "description",
      key: "description",
      ellipsis: true,
      width: 200,
      align: align.left,
      render: (val) => (
        <span title={val} className="text-truncate-1">
          {val}
        </span>
      ),
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
