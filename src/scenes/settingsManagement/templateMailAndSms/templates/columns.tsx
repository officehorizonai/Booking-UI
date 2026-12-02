import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { getOptionsFromEnum, ModuleTemplateEmailEnum } from "@lib/enum"

import { renderDate, renderIsActive } from "@lib/helper"

const { align } = AppConsts
const modules = getOptionsFromEnum(ModuleTemplateEmailEnum, "MODULE")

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
            ?.label || L("SYSTEM_DEFAULT_NOTIFICATION")
        return <>{L(thismodule)}</>
      },
    },
    {
      title: L("TEMPLATE_LIST_FUNCTION"),
      dataIndex: "notificationCode",
      key: "notificationCode",
      ellipsis: false,
      width: 170,
      render: (text, record) =>
        L(`NOTIFICATION_TEMPLATE_${record.notificationType?.notificationCode}`),
    },
    actionColumn,

    {
      title: L("TEMPLATE_LIST_STATUS"),
      dataIndex: "isActive",
      key: "isActive",
      ellipsis: false,
      align: align.center,
      width: 150,
      render: (isActive, record) => {
        return renderIsActive(isActive)
      },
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
