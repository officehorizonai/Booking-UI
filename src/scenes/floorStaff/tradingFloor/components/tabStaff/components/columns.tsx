import { HistoryOutlined, StarFilled, StarOutlined } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { renderDateTime } from "@lib/helper"
import { Button, Popover, Tag } from "antd"
const { align } = AppConsts
type FixedType = "left" | "right" | boolean

const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("TRADINGFLOOR_USER_PHONE"),
      dataIndex: "user",
      key: "user",
      width: 180,
      ellipsis: false,
      render: (user) => user.phoneNumber,
    },

    {
      title: L("TRADINGFLOOR_USER_EMAIL"),
      dataIndex: "user",
      key: "user",
      width: 200,
      render: (user) => user?.emailAddress,
    },

    {
      title: L("ROLE"),
      dataIndex: "user",
      key: "user",
      width: 250,
      align: align.left,
      render: (user) => (
        <>
          {user?.roleNames?.map((item, index) => (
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
      width: 130,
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
      title: L("TRADINGFLOOR_USER_LEVER"),
      dataIndex: "user",
      key: "user",
      ellipsis: true,
      width: 130,
      render: (user) => user?.titleName,
    },
    {
      title: L("TRADINGFLOOR_USER_TRADINGFLOOR"),
      dataIndex: "agencyMaster",
      key: "agencyMaster",
      ellipsis: true,
      width: 150,
      render: (agencyMaster) => agencyMaster?.name,
    },

    {
      title: (
        <Popover content={L("SYSTEM")}>
          <HistoryOutlined style={{ fontSize: "110%" }} />
        </Popover>
      ),
      dataIndex: "user",
      key: "user",
      width: 50,
      align: align.center,
      readonly: true,
      fixed: "right" as FixedType,
      render: (user, row) => {
        return (
          <Popover
            placement="right"
            content={
              <div className="text-muted small">
                <div>
                  {L("CREATED_AT")}{" "}
                  {user?.creationTime ? renderDateTime(user.creationTime) : "-"}
                </div>
              </div>
            }
          >
            <HistoryOutlined style={{ fontSize: "110%", color: "#5e5e5e" }} />
          </Popover>
        )
      },
    },
  ]

  return data
}

export default columns
