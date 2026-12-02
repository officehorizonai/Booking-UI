import { StarFilled, StarOutlined } from "@ant-design/icons"
import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { Button, Tag } from "antd"

const { align } = AppConsts

const columns = (actionColumn?, sources?) => {
  const data = [
    actionColumn,
    {
      title: L("PHONE_NUMBER"),
      dataIndex: "phoneNumber",
      key: "phoneNumber",
      ellipsis: true,
      width: 120,
      render: (phone) => phone,
    },
    {
      title: L("EMAIL"),
      dataIndex: "emailAddress",
      key: "emailAddress",
      width: 150,
      ellipsis: false,
      render: (email) => email,
    },

    {
      title: L("ROLE"),
      dataIndex: "roleNames",
      key: "roleNames",
      width: 300,
      align: align.left,
      render: (roleNames) => (
        <>
          {roleNames?.map((item, index) => (
            <Tag key={index} color="blue">
              {item}
            </Tag>
          )) ?? []}
        </>
      ),
    },
    {
      title: L("STAFF_IS_DEFAULT_LIVING"),
      dataIndex: "isDefaultOnLiving",
      key: "isDefaultOnLiving",
      align: align.center,
      render: (isDefaultOnLiving, row) => (
        <>
          {isDefaultOnLiving ? (
            <Button size="large" type="link" icon={<StarFilled />} />
          ) : (
            <Button size="large" type="link" icon={<StarOutlined />} />
          )}
        </>
      ),
    },
    {
      title: L("POSITION"),
      width: 150,
      dataIndex: "titleName",
      key: "titleName",
      ellipsis: false,
      render: (titleName) => titleName,
    },
    {
      title: L("TAB_TRADING_FLOOR"),
      dataIndex: "agencyMaster",
      width: 300,
      key: "agencyMaster",
      align: align.left,
      ellipsis: false,
      render: (agencyMaster) => <>{agencyMaster?.name}</>,
    },

    SystemHistoryColumn,
  ]
  return data
}

export default columns
