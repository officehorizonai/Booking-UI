import {
  CheckOutlined,
  CloseCircleOutlined,
  MailOutlined,
  MessageOutlined,
} from "@ant-design/icons"
import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { StatusTag } from "@lib/helper"

const { align } = AppConsts

const columns = (actionColumn?) => {
  const data = [
    {
      title: L("NOTIFICATION_LIST_PROJECT"),
      dataIndex: "project",
      key: "project",
      fixed: "left",
      render: (project) => <>{project}</>,
    },
    actionColumn,
    {
      title: L("NOTIFICATION_LIST_TEMPLATE"),
      dataIndex: "template",
      key: "template",

      render: (template) => <>{template}</>,
    },
    {
      title: L("NOTIFICATION_LIST_CREATE_SEND_DATE"),
      dataIndex: "template",
      key: "template",

      render: (_, record) => (
        <div className="flex column">
          <span>{record.createDate}</span>
          <span>{record.sendDate}</span>
        </div>
      ),
    },

    {
      title: L("NOTIFICATION_LIST_CREATOR"),
      dataIndex: "creator",
      key: "creator",

      render: (creator) => <>{creator}</>,
    },
    {
      title: L("NOTIFICATION_LIST_TOTAL_CONTRACT"),
      dataIndex: "contractCount",
      key: "contractCount",
      align: align.center,
      render: (contractCount) => <>{contractCount}</>,
    },
    {
      title: L("NOTIFICATION_LIST_METHOD"),
      dataIndex: "methods",
      key: "methods",
      render: (methods) => {
        const totalSmsReject = methods?.sms - methods?.smsSuccess
        const totalEmailReject = methods?.email - methods?.emailSuccess
        return (
          <div className="flex column">
            <span>
              <MessageOutlined className="mr-1" />
              {methods?.smsSuccess}
              <CheckOutlined style={{ color: "#1E854A" }} />{" "}
              {totalSmsReject > 0 && (
                <>
                  {" "}
                  {totalSmsReject}{" "}
                  <CloseCircleOutlined style={{ color: "#C31019" }} />
                </>
              )}
            </span>
            <span>
              <MailOutlined className="mr-1" />
              {methods?.emailSuccess}
              <CheckOutlined style={{ color: "#1E854A" }} />{" "}
              {totalEmailReject > 0 && (
                <>
                  {" "}
                  {totalEmailReject}{" "}
                  <CloseCircleOutlined style={{ color: "#C31019" }} />
                </>
              )}
            </span>
          </div>
        )
      },
    },

    {
      title: L("NOTIFICATION_LIST_STATUS"),
      dataIndex: "status",
      key: "status",
      align: align.center,
      ellipsis: true,
      render: (status) => {
        return <StatusTag value={status} />
      },
    },
    SystemHistoryColumn,
  ]

  return data
}

export default columns
