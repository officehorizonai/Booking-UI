import { TagsOutlined } from "@ant-design/icons"
import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"

const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    actionColumn,

    {
      title: L("SALE_POLICY_LIST_PROMOTION_PROGRAM"),
      dataIndex: "promotions",
      key: "promotions",
      align: align.left,
      ellipsis: true,
      render: (promotions) => (
        <>
          {promotions?.map((item) => (
            <span>
              <TagsOutlined style={{ color: "#961212", fontSize: 16 }} />{" "}
              {item?.name} <br />
            </span>
          ))}
        </>
      ),
    },
    {
      title: L("SALE_POLICY_LIST_PAYMENT_SCHEDULE"),
      dataIndex: "paymentSchedules",
      key: "paymentSchedules",
      align: align.left,
      ellipsis: true,
      render: (paymentSchedules) => (
        <>
          {paymentSchedules?.map((item) => (
            <span>
              {item?.name} <br />
            </span>
          ))}
        </>
      ),
    },
    SystemHistoryColumn,
  ]

  return data
}

export default columns
