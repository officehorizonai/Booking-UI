import {
  FileSearchOutlined,
  // FlagOutlined,
  HomeOutlined,
  MailOutlined,
  PhoneOutlined,
} from "@ant-design/icons"
import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { CustomerActivityTypeEnum } from "@lib/enum"
import { renderDate } from "@lib/helper"

const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    {
      title: L("ACTIVITY_LIST_TYPE"),
      dataIndex: "type",
      key: "type",
      ellipsis: false,
      render: (type) => {
        const typeIcon = {
          [CustomerActivityTypeEnum.CALL]: (
            <div className="flex gap-2">
              <PhoneOutlined style={{ color: "#0F50A9" }} />{" "}
              <span>{L("ACTIVITY_LIST_TYPE_CALL")}</span>{" "}
            </div>
          ),
          [CustomerActivityTypeEnum.EMAIL]: (
            <div className="flex gap-2">
              <MailOutlined style={{ color: "#C8660E" }} />{" "}
              <span>{L("ACTIVITY_LIST_TYPE_EMAIL")}</span>
            </div>
          ),
          [CustomerActivityTypeEnum.PROPOSAL]: (
            <div className="flex gap-2">
              <FileSearchOutlined />{" "}
              <span>{L("ACTIVITY_LIST_TYPE_PROPOSAL")}</span>
            </div>
          ),
          [CustomerActivityTypeEnum.SITEVISIT]: (
            <div className="flex gap-2">
              <HomeOutlined /> <span>{L("ACTIVITY_LIST_TYPE_SITEVISIT")}</span>
            </div>
          ),
          // [CustomerActivityTypeEnum.RESERVATION]: (
          //   <div className="flex gap-2">
          //     <FlagOutlined />{" "}
          //     <span>{L("ACTIVITY_LIST_TYPE_RESERVATION")}</span>
          //   </div>
          // ),
        }[type]

        return <>{typeIcon}</>
      },
    },
    actionColumn,
    {
      title: L("ACTIVITY_LIST_DESCRIPTION"),
      dataIndex: "description",
      key: "description",
      ellipsis: false,
      width: 400,
      render: (description) => (
        <div className="text-truncate-1">{description ?? ""}</div>
      ),
    },
    {
      title: L("ACTIVITY_LIST_CREATE_DATE"),
      dataIndex: "createdAt",
      key: "createdAt",
      ellipsis: false,
      align: align.center,
      render: renderDate,
    },
    {
      title: L("ACTIVITY_LIST_STAFF"),
      dataIndex: "creatorUser",
      key: "creatorUser",
      ellipsis: true,
      render: (creatorUser) => <>{creatorUser?.displayName ?? ""}</>,
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
