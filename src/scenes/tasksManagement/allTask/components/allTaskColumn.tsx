import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { renderDate } from "@lib/helper"
import { Tag } from "antd"
// import { CalendarOutlined, UserOutlined } from "@ant-design/icons/lib";
// import { renderDateTime } from "@lib/helper";
const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("INQUYRY_NAME"),
      dataIndex: "inquiry",
      key: "inquiry",
      ellipsis: true,
      render: (inquiry) => <>{inquiry?.inquiryName}</>,
    },

    {
      title: L("TASK_STATUS"),
      dataIndex: "inquiryTaskStatus",
      key: "inquiryTaskStatus",
      ellipsis: false,
      align: align.left,
      render: (inquiryTaskStatus) => <>{inquiryTaskStatus?.name}</>,
    },
    {
      title: L("DUE_DATE"),
      dataIndex: "dueDate",
      key: "dueDate",
      ellipsis: false,
      align: align.center,
      render: renderDate,
    },
    {
      title: L("PIC"),
      dataIndex: "inquiryTaskUser",
      key: "inquiryTaskUser",
      render: (inquiryTaskUser) => (
        <>
          {inquiryTaskUser?.map((item, index) => {
            return <Tag key={index}>{item?.user.displayName}</Tag>
          })}
        </>
      ),
    },
    {
      title: L("REMARK"),
      dataIndex: "description",
      key: "description",
      ellipsis: true,
      width: 300,
      render: (description) => <>{description}</>,
    },
    SystemHistoryColumn,
  ]

  return data
}

export default columns
