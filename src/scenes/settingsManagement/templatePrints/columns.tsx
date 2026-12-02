import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { getOptionsFromEnum, ModuleTemplatePrintEnum } from "@lib/enum"

import { renderDate, renderIsActive } from "@lib/helper"
const modules = getOptionsFromEnum(ModuleTemplatePrintEnum, "MODULE")

const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    {
      title: L("TABLE_INDEX"),
      dataIndex: "index",
      key: "index",
      ellipsis: false,
      align: align.right,
      width: 60,
      fixed: "left",
      render: (text, record, index) => index + 1,
    },

    {
      title: L("TEMPLATE_LIST_MODULE"),
      dataIndex: "module",
      key: "module",
      ellipsis: false,
      width: 150,
      render: (text, record) => {
        const thismodule =
          modules.find((item) => item.id === record.notificationType?.moduleId)
            ?.label || ""
        return <>{L(thismodule)}</>
      },
    },
    actionColumn,
    {
      title: L("TEMPLATE_LIST_FUNCTION"),
      dataIndex: "notificationCode",
      key: "notificationCode",
      ellipsis: false,
      width: 170,
      render: (text, record) =>
        L(`NOTIFICATION_TEMPLATE_${record.notificationType?.notificationCode}`),
    },

    {
      title: L("TEMPLATE_LIST_STATUS"),
      dataIndex: "isActive",
      key: "isActive",
      ellipsis: false,
      width: 150,
      render: (isActive, record) => {
        return renderIsActive(isActive)
      },
    },
    {
      title: L("TEMPLATE_LIST_PROJECT_ID"),
      dataIndex: "notificationTemplate",
      key: "notificationTemplate",
      ellipsis: false,
      width: 150,
      render: (notificationTemplate) =>
        notificationTemplate?.project?.projectName,
    },
    {
      title: L("TEMPLATE_LIST_CREATED_BY"),
      dataIndex: "creatorUser",
      key: "creatorUser",
      ellipsis: false,
      width: 150,
      render: (creatorUser) => creatorUser?.displayName,
    },
    {
      title: L("TEMPLATE_LIST_CREATION_TIME"),
      dataIndex: "creationTime",
      key: "creationTime",
      ellipsis: false,
      width: 120,
      render: renderDate,
    },
  ]

  return data
}

export default columns
