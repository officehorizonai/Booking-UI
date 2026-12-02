import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { getOptionsFromEnum, RequestStatusEnum } from "@lib/enum"
import { renderDate, StatusTag } from "@lib/helper"

const { align } = AppConsts
const reqestStatusEnum = getOptionsFromEnum(RequestStatusEnum, "REQUEST_STATUS")

const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("CUSTOMER_APPROVAL_REQUEST_PROPSAL_USER"),
      dataIndex: "creatorUser",
      key: "creatorUser",
      ellipsis: false,
      align: align.center,
      render: (creatorUser) => <>{creatorUser?.displayName}</>,
    },
    {
      title: L("CUSTOMER_APPROVAL_REQUEST_CREATED_DATE"),
      dataIndex: "creationTime",
      key: "creationTime",
      ellipsis: false,
      align: align.center,
      render: renderDate,
    },
    {
      title: L("CUSTOMER_APPROVAL_REQUEST_STATUS"),
      dataIndex: "status",
      key: "status",
      ellipsis: true,
      render: (_, record) => {
        const thisStatus = reqestStatusEnum.find(
          (item) => item.value === record?.requestDetail?.requestStatus
        )

        return <StatusTag value={thisStatus?.label} />
      },
    },

    {
      title: L("CUSTOMER_APPROVAL_REQUEST_NOTE"),
      dataIndex: "note",
      key: "note",
      ellipsis: true,
      render: (note) => <>{note}</>,
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
