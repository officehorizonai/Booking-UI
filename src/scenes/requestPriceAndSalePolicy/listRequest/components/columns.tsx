import { CalendarOutlined, TagsOutlined } from "@ant-design/icons"
import SystemHistoryColumn, {
  RenderDesc,
} from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { getOptionsFromEnum, RequestStatusEnum } from "@lib/enum"
import { renderDateTime, StatusTag } from "@lib/helper"

const { align } = AppConsts
const requestStatusEnum = getOptionsFromEnum(
  RequestStatusEnum,
  "REQUEST_STATUS"
)

const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("REQUEST_PRICE_LIST_SALE_POLICY"),
      dataIndex: "salesPolicy",
      key: "salesPolicy",
      render: (salesPolicy) => <>{salesPolicy?.name}</>,
    },
    {
      title: L("REQUEST_PRICE_LIST_PROMOTION"),
      dataIndex: "promotions",
      key: "promotions",
      render: (_, record) => (
        <div className="flex column">
          {record.salesPolicy?.promotions?.map((item) => (
            <span key={item.id}>
              <TagsOutlined style={{ color: "#961212" }} /> {item.name}
            </span>
          ))}
        </div>
      ),
    },
    {
      title: L("REQUEST_PRICE_LIST_PAYMENT_SCHEDULE"),
      dataIndex: "paymentSchedules",
      key: "paymentSchedules",
      render: (_, record) => (
        <div className="flex column">
          {record.salesPolicy?.paymentSchedules?.map((item) => (
            <span key={item.id}>
              <CalendarOutlined style={{ color: "#961212" }} /> {item.name}
            </span>
          ))}
        </div>
      ),
    },
    {
      title: L("REQUEST_PRICE_LIST_CREATOR"),
      dataIndex: "creatorUser",
      key: "creatorUser",

      render: (creatorUser) => <>{creatorUser?.displayName}</>,
    },
    {
      title: L("REQUEST_PRICE_LIST_CREATION_DATE"),
      dataIndex: "creationTime",
      key: "creationTime",

      render: renderDateTime,
    },

    {
      title: L("REQUEST_PRICE_LIST_STATUS"),
      dataIndex: "status",
      key: "status",
      align: align.center,
      ellipsis: true,
      render: (status, record) => {
        const thisStatus = requestStatusEnum.find(
          (item) => item.value === record.requestDetail?.requestStatus
        )

        return <StatusTag value={thisStatus?.label} />
      },
    },
    {
      title: L("REQUEST_PRICE_LIST_DESCRIPTION"),
      dataIndex: "description",
      key: "description",

      render: (description) => <>{RenderDesc(description, L("NOTE"))}</>,
    },
    SystemHistoryColumn,
  ]

  return data
}

export default columns
